'use client';
import { useEffect, useState } from 'react';
import { Alert, Modal, Table, TableColumnsType, Tag } from 'antd';
import dayjs from 'dayjs';
import { gemaErrorMessage, gemaServices } from '@/services/gemaServices';
import { DateRange, FailedDelivery, UnansweredQuestion } from '../types';

const DATE_FORMAT = 'DD/MM/YYYY HH:mm';

/** Carga los datos de un detalle cuando se abre, y los descarta si se cierra. */
const useDetail = <T extends object>(
	open: boolean,
	range: DateRange,
	load: (range: DateRange) => Promise<T[]>
) => {
	const [rows, setRows] = useState<T[]>([]);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		if (!open) return;
		let cancelled = false;
		setIsLoading(true);
		setError(null);
		load(range)
			.then(data => !cancelled && setRows(data))
			.catch(err => !cancelled && setError(gemaErrorMessage(err)))
			.finally(() => !cancelled && setIsLoading(false));
		return () => {
			cancelled = true;
		};
		// `load` es estable: viene de gemaServices.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [open, range]);

	return { rows, isLoading, error };
};

interface DetailModalProps {
	open: boolean;
	range: DateRange;
	onClose: () => void;
}

const QUESTION_COLUMNS: TableColumnsType<UnansweredQuestion> = [
	{ title: 'Lo que preguntó', dataIndex: 'rawText' },
	{
		title: 'Tipo',
		dataIndex: 'queryType',
		width: 130,
		render: (type: UnansweredQuestion['queryType']) =>
			type === 'general_question' ? (
				<Tag color='purple'>Pregunta</Tag>
			) : (
				<Tag color='gold'>Producto</Tag>
			)
	},
	{
		title: 'Cliente',
		dataIndex: 'phoneNumber',
		width: 140,
		render: (phone: string) => `+${phone}`
	},
	{
		title: 'Fecha',
		dataIndex: 'createdDate',
		width: 140,
		render: (date: string) => dayjs(date).format(DATE_FORMAT)
	}
];

export const UnansweredQuestionsModal = ({
	open,
	range,
	onClose
}: DetailModalProps) => {
	const { rows, isLoading, error } = useDetail(
		open,
		range,
		gemaServices.getUnansweredQuestions
	);

	return (
		<Modal
			title='Preguntas sin respuesta'
			open={open}
			onCancel={onClose}
			footer={null}
			width={860}
			destroyOnClose
		>
			<p className='text-gray-500' style={{ marginBottom: 12 }}>
				Búsquedas de producto sin resultados y preguntas que Gema respondió sin
				una FAQ o ficha que la respaldara. Sirven para ampliar la base de
				respuestas.
			</p>
			{error ? <Alert type='error' message={error} showIcon /> : null}
			<Table
				rowKey='id'
				columns={QUESTION_COLUMNS}
				dataSource={rows}
				loading={isLoading}
				size='small'
				scroll={{ x: 640, y: 420 }}
				pagination={false}
			/>
		</Modal>
	);
};

const DELIVERY_COLUMNS: TableColumnsType<FailedDelivery> = [
	{
		title: 'Cliente',
		dataIndex: 'phoneNumber',
		width: 140,
		render: (phone: string | null) => (phone ? `+${phone}` : '—')
	},
	{ title: 'Motivo (Meta)', dataIndex: 'errorMessage' },
	{
		title: 'Fecha',
		dataIndex: 'createdDate',
		width: 140,
		render: (date: string) => dayjs(date).format(DATE_FORMAT)
	}
];

export const FailedDeliveriesModal = ({
	open,
	range,
	onClose
}: DetailModalProps) => {
	const { rows, isLoading, error } = useDetail(
		open,
		range,
		gemaServices.getFailedDeliveries
	);

	return (
		<Modal
			title='Mensajes no entregados'
			open={open}
			onCancel={onClose}
			footer={null}
			width={760}
			destroyOnClose
		>
			<p className='text-gray-500' style={{ marginBottom: 12 }}>
				Mensajes que WhatsApp aceptó pero no pudo entregar: respuestas de Gema o
				documentos enviados desde el panel. El cliente no los recibió.
			</p>
			{error ? <Alert type='error' message={error} showIcon /> : null}
			<Table
				rowKey='id'
				columns={DELIVERY_COLUMNS}
				dataSource={rows}
				loading={isLoading}
				size='small'
				scroll={{ x: 560, y: 420 }}
				pagination={false}
			/>
		</Modal>
	);
};
