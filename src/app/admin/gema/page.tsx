'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, DatePicker, Input, Segmented } from 'antd';
import dayjs, { Dayjs } from 'dayjs';
import GemaStats from '@/components/admin/gema/GemaStats';
import ConversationList from '@/components/admin/gema/ConversationList';
import ConversationChat from '@/components/admin/gema/ConversationChat';
import {
	FailedDeliveriesModal,
	UnansweredQuestionsModal
} from '@/components/admin/gema/IssueModals';
import { gemaErrorMessage, gemaServices } from '@/services/gemaServices';
import useAutoRefresh from '@/hooks/useAutoRefresh';
import {
	ConversationStats,
	ConversationSummary,
	REFRESH_MS,
	StateFilter,
	STATE_META
} from '@/components/admin/gema/types';

const { RangePicker } = DatePicker;

const STATE_OPTIONS: { label: string; value: StateFilter }[] = [
	{ label: 'Todas', value: 'all' },
	{ label: STATE_META.unanswered.label, value: 'unanswered' },
	{ label: STATE_META.ai.label, value: 'ai' },
	{ label: STATE_META.handed_off.label, value: 'handed_off' },
	{ label: STATE_META.human.label, value: 'human' }
];

const DEFAULT_PAGE_SIZE = 20;
const SEARCH_DEBOUNCE_MS = 400;

const GemaPage = () => {
	const [dates, setDates] = useState<[Dayjs, Dayjs]>([
		dayjs().subtract(6, 'day'),
		dayjs()
	]);
	const [state, setState] = useState<StateFilter>('all');
	const [searchInput, setSearchInput] = useState('');
	const [search, setSearch] = useState('');
	const [page, setPage] = useState(1);
	const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

	const [stats, setStats] = useState<ConversationStats>();
	const [conversations, setConversations] = useState<ConversationSummary[]>([]);
	const [total, setTotal] = useState(0);
	const [isLoadingStats, setIsLoadingStats] = useState(true);
	const [isLoadingList, setIsLoadingList] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [selected, setSelected] = useState<ConversationSummary | null>(null);
	const [openDetail, setOpenDetail] = useState<
		'questions' | 'deliveries' | null
	>(null);

	// Cada petición lleva un número: si llega la respuesta de una anterior
	// (filtros cambiados rápido), se descarta en vez de pisar la nueva.
	const statsRequest = useRef(0);
	const listRequest = useRef(0);

	const range = useMemo(
		() => ({
			from: dates[0].format('YYYY-MM-DD'),
			to: dates[1].format('YYYY-MM-DD')
		}),
		[dates]
	);

	useEffect(() => {
		const timer = setTimeout(() => {
			setSearch(searchInput.trim());
			setPage(1);
		}, SEARCH_DEBOUNCE_MS);
		return () => clearTimeout(timer);
	}, [searchInput]);

	// En segundo plano no se muestra la carga ni se borra lo que ya se ve si falla.
	const loadStats = useCallback(
		(isBackground = false) => {
			const request = ++statsRequest.current;
			if (!isBackground) setIsLoadingStats(true);
			return gemaServices
				.getStats(range)
				.then(data => {
					if (request === statsRequest.current) setStats(data);
				})
				.catch(err => {
					if (request !== statsRequest.current) return;
					if (!isBackground) setStats(undefined);
					setError(gemaErrorMessage(err));
				})
				.finally(() => {
					if (request === statsRequest.current) setIsLoadingStats(false);
				});
		},
		[range]
	);

	const loadList = useCallback(
		(isBackground = false) => {
			const request = ++listRequest.current;
			if (!isBackground) setIsLoadingList(true);
			return gemaServices
				.getConversations({ ...range, state, search, page, pageSize })
				.then(data => {
					if (request !== listRequest.current) return;
					setConversations(data.conversations);
					setTotal(data.total);
					setError(null);
				})
				.catch(err => {
					if (request !== listRequest.current) return;
					if (!isBackground) {
						setConversations([]);
						setTotal(0);
					}
					setError(gemaErrorMessage(err));
				})
				.finally(() => {
					if (request === listRequest.current) setIsLoadingList(false);
				});
		},
		[range, state, search, page, pageSize]
	);

	useEffect(() => {
		loadStats();
	}, [loadStats]);

	useEffect(() => {
		loadList();
	}, [loadList]);

	useAutoRefresh(() => {
		loadStats(true);
		loadList(true);
	}, REFRESH_MS);

	const handleDatesChange = (values: [Dayjs | null, Dayjs | null] | null) => {
		if (!values?.[0] || !values?.[1]) return;
		setDates([values[0], values[1]]);
		setPage(1);
	};

	const handleStateChange = (value: StateFilter) => {
		setState(value);
		setPage(1);
	};

	return (
		<section className='flex flex-col gap-4'>
			<div className='flex flex-wrap justify-between items-center gap-3'>
				<h2 className='text-2xl font-semibold'>Gema</h2>
				<RangePicker
					value={dates}
					onChange={handleDatesChange}
					allowClear={false}
					format='DD/MM/YYYY'
					disabledDate={current => current.isAfter(dayjs(), 'day')}
				/>
			</div>

			{error ? (
				<Alert
					type='error'
					message={error}
					showIcon
					closable
					onClose={() => setError(null)}
				/>
			) : null}

			<GemaStats
				stats={stats}
				isLoading={isLoadingStats}
				selectedState={state}
				onSelectState={handleStateChange}
				onOpenQuestions={() => setOpenDetail('questions')}
				onOpenDeliveries={() => setOpenDetail('deliveries')}
			/>

			<div className='flex flex-wrap justify-between items-center gap-3'>
				<Segmented
					options={STATE_OPTIONS}
					value={state}
					onChange={value => handleStateChange(value as StateFilter)}
				/>
				<Input.Search
					placeholder='Buscar por nombre o teléfono'
					allowClear
					value={searchInput}
					onChange={e => setSearchInput(e.target.value)}
					style={{ width: 280 }}
				/>
			</div>

			<ConversationList
				conversations={conversations}
				total={total}
				page={page}
				pageSize={pageSize}
				isLoading={isLoadingList}
				onPageChange={(newPage, newPageSize) => {
					setPage(newPageSize !== pageSize ? 1 : newPage);
					setPageSize(newPageSize);
				}}
				onOpen={setSelected}
			/>

			<ConversationChat
				conversation={selected}
				onClose={() => setSelected(null)}
			/>
			<UnansweredQuestionsModal
				open={openDetail === 'questions'}
				range={range}
				onClose={() => setOpenDetail(null)}
			/>
			<FailedDeliveriesModal
				open={openDetail === 'deliveries'}
				range={range}
				onClose={() => setOpenDetail(null)}
			/>
		</section>
	);
};

export default GemaPage;
