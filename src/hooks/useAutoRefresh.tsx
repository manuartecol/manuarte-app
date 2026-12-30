import { useEffect, useRef } from 'react';

/**
 * Llama a `refresh` cada `intervalMs` mientras la pestaña está visible. Oculta no
 * consulta, y al volver se actualiza de una vez si ya pasó el intervalo.
 */
const useAutoRefresh = (
	refresh: () => void,
	intervalMs: number,
	enabled = true
) => {
	const latest = useRef(refresh);
	useEffect(() => {
		latest.current = refresh;
	}, [refresh]);

	useEffect(() => {
		if (!enabled) return;
		let lastRun = Date.now();
		const run = () => {
			if (document.hidden || Date.now() - lastRun < intervalMs) return;
			lastRun = Date.now();
			latest.current();
		};
		// Se revisa más seguido que el intervalo: el navegador frena los
		// temporizadores de una pestaña que estuvo oculta.
		const timer = setInterval(run, Math.min(intervalMs, 5000));
		document.addEventListener('visibilitychange', run);
		return () => {
			clearInterval(timer);
			document.removeEventListener('visibilitychange', run);
		};
	}, [intervalMs, enabled]);
};

export default useAutoRefresh;
