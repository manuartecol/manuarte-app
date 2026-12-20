'use client';
import { Skeleton } from 'antd';
import {
	PiChatsCircle,
	PiRobot,
	PiUserSwitch,
	PiHourglassMedium,
	PiPauseCircle,
	PiQuestion,
	PiWarningCircle
} from 'react-icons/pi';
import { ConversationStats, StateFilter, STATE_META } from '../types';

const ICON_CLASS = 'w-9 h-9 mb-2 inline-block';

/** Tarjetas de estado: suman el total y filtran la tabla al hacer clic. */
const STATE_WIDGETS: {
	filter: StateFilter;
	statKey: keyof ConversationStats;
	label: string;
	icon: React.ReactNode;
}[] = [
	{
		filter: 'all',
		statKey: 'conversations',
		label: 'Conversaciones',
		icon: <PiChatsCircle className={`${ICON_CLASS} text-sky-500`} />
	},
	{
		filter: 'ai',
		statKey: 'ai',
		label: STATE_META.ai.label,
		icon: <PiRobot className={`${ICON_CLASS} text-emerald-500`} />
	},
	{
		filter: 'human',
		statKey: 'human',
		label: STATE_META.human.label,
		icon: <PiUserSwitch className={`${ICON_CLASS} text-indigo-500`} />
	},
	{
		filter: 'unanswered',
		statKey: 'unanswered',
		label: STATE_META.unanswered.label,
		icon: <PiHourglassMedium className={`${ICON_CLASS} text-red-500`} />
	},
	{
		filter: 'inactive',
		statKey: 'inactive',
		label: STATE_META.inactive.label,
		icon: <PiPauseCircle className={`${ICON_CLASS} text-gray-400`} />
	}
];

const CARD_CLASS =
	'shadow-[6px_6px_24px_rgba(0,0,0,0.25)] py-4 rounded-lg w-full cursor-pointer transition duration-200 hover:scale-105 border-2';

interface GemaStatsProps {
	stats?: ConversationStats;
	isLoading: boolean;
	selectedState: StateFilter;
	onSelectState: (state: StateFilter) => void;
	onOpenQuestions: () => void;
	onOpenDeliveries: () => void;
}

const Value = ({ isLoading, value }: { isLoading: boolean; value?: number }) =>
	isLoading ? (
		<div>
			<Skeleton.Node style={{ width: 60, height: 36 }} active />
		</div>
	) : (
		<h4 className='title-font font-medium text-3xl text-gray-900'>
			{value ?? 0}
		</h4>
	);

const GemaStats = ({
	stats,
	isLoading,
	selectedState,
	onSelectState,
	onOpenQuestions,
	onOpenDeliveries
}: GemaStatsProps) => (
	<div className='flex flex-col gap-2'>
		<div className='flex flex-wrap justify-center text-center'>
			{STATE_WIDGETS.map(({ filter, statKey, label, icon }) => (
				<div key={filter} className='p-3 lg:w-1/5 sm:w-1/3 w-1/2 flex'>
					<button
						type='button'
						onClick={() => onSelectState(filter)}
						className={`${CARD_CLASS} ${
							selectedState === filter ? 'border-sky-400' : 'border-transparent'
						}`}
					>
						{icon}
						<Value isLoading={isLoading} value={stats?.[statKey]} />
						<p className='leading-relaxed'>{label}</p>
					</button>
				</div>
			))}
		</div>

		<div className='flex flex-wrap justify-center text-center'>
			<div className='p-3 sm:w-1/3 w-1/2 flex'>
				<button
					type='button'
					onClick={onOpenQuestions}
					className={`${CARD_CLASS} border-transparent`}
				>
					<PiQuestion className={`${ICON_CLASS} text-yellow-500`} />
					<Value isLoading={isLoading} value={stats?.unansweredQuestions} />
					<p className='leading-relaxed'>Preguntas sin respuesta</p>
				</button>
			</div>
			<div className='p-3 sm:w-1/3 w-1/2 flex'>
				<button
					type='button'
					onClick={onOpenDeliveries}
					className={`${CARD_CLASS} border-transparent`}
				>
					<PiWarningCircle className={`${ICON_CLASS} text-red-500`} />
					<Value isLoading={isLoading} value={stats?.failedDeliveries} />
					<p className='leading-relaxed'>Mensajes no entregados</p>
				</button>
			</div>
		</div>
	</div>
);

export default GemaStats;
