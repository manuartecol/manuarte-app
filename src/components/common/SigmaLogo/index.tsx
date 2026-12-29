// Trazos de Montserrat Bold convertidos a curvas, para no cargar la fuente solo
// por el logo. Todos comparten un alto de 46 unidades
const VIEW_HEIGHT = 46;
const LETTERS_WIDTH = 116.4;
const LAST_LETTER_WIDTH = 55.2;
const LETTERS = [
	{
		x: 0,
		d: 'M17.9 44.8Q12.6 44.8 7.8 43.3Q3 41.9 0 39.7L3.5 32Q6.3 34 10.2 35.3Q14 36.6 18 36.6Q21 36.6 22.8 36Q24.7 35.4 25.6 34.3Q26.5 33.3 26.5 31.9Q26.5 30.1 25.1 29.1Q23.7 28 21.4 27.4Q19.2 26.7 16.4 26.1Q13.7 25.5 11 24.6Q8.2 23.8 6 22.4Q3.7 21 2.3 18.7Q0.9 16.5 0.9 12.9Q0.9 9.2 2.9 6.1Q5 3 9.1 1.1Q13.2 -0.8 19.4 -0.8Q23.6 -0.8 27.6 0.2Q31.6 1.2 34.7 3.1L31.6 10.9Q28.5 9.1 25.4 8.3Q22.3 7.4 19.4 7.4Q16.4 7.4 14.5 8.1Q12.6 8.8 11.8 9.9Q11 11 11 12.4Q11 14.1 12.4 15.2Q13.8 16.2 16 16.8Q18.3 17.5 21 18.1Q23.8 18.7 26.5 19.5Q29.2 20.4 31.5 21.7Q33.8 23.1 35.2 25.4Q36.6 27.7 36.6 31.1Q36.6 34.8 34.5 37.9Q32.4 41 28.3 42.9Q24.2 44.8 17.9 44.8Z'
	},
	{ x: 45.6, d: 'M0 44V0H10.2V44Z' },
	{
		x: 64.8,
		d: 'M24 44.8Q18.8 44.8 14.4 43.1Q10.1 41.4 6.8 38.3Q3.6 35.3 1.8 31.1Q0 27 0 22Q0 17 1.8 12.9Q3.6 8.7 6.9 5.7Q10.1 2.6 14.5 0.9Q18.9 -0.8 24.2 -0.8Q30 -0.8 34.7 1.2Q39.4 3.1 42.6 6.9L36.1 12.9Q33.7 10.4 30.9 9.1Q28 7.9 24.7 7.9Q21.5 7.9 18.9 8.9Q16.2 9.9 14.3 11.8Q12.4 13.7 11.3 16.3Q10.3 18.9 10.3 22Q10.3 25.1 11.3 27.7Q12.4 30.2 14.3 32.2Q16.2 34.1 18.8 35.1Q21.4 36.1 24.6 36.1Q27.6 36.1 30.5 35.1Q33.3 34.1 36 31.8L41.8 39.2Q38.2 41.9 33.5 43.3Q28.7 44.8 24 44.8ZM41.8 39.2 32.5 37.8V21.3H41.8Z'
	}
];
const LAST_LETTER = {
	x: 5.8,
	d: 'M0 44 19.6 0H29.7L49.3 44H38.7L22.6 5.2H26.6L10.4 44ZM9.8 34.6 12.5 26.8H35.1L37.9 34.6Z'
};

const COLORS = {
	light: { text: '#0B2A4A', right: '#1677FF', left: '#0B4A8F', tip: '#D81E2C' },
	dark: { text: '#FFFFFF', right: '#3C95FF', left: '#A6D1FF', tip: '#FF5A63' }
};

const toEm = (units: number) => `${units / VIEW_HEIGHT}em`;

interface SigmaLogoProps {
	/** Fondo sobre el que se dibuja */
	background?: keyof typeof COLORS;
	/** Deja solo la M, que al girar se lee como la letra sigma */
	collapsed?: boolean;
	/** El alto del logo es el `font-size` que reciba aquí */
	className?: string;
}

const SigmaLogo = ({
	background = 'light',
	collapsed = false,
	className = ''
}: SigmaLogoProps) => {
	const { text, right, left, tip } = COLORS[background];
	const lettersClass =
		'block overflow-hidden transition-all duration-200 motion-reduce:transition-none';

	return (
		<span
			role='img'
			aria-label='SIGMA'
			className={`inline-flex items-center leading-none ${className}`}
		>
			<span
				className={lettersClass}
				style={{
					width: collapsed ? 0 : toEm(LETTERS_WIDTH),
					opacity: collapsed ? 0 : 1
				}}
			>
				<svg
					aria-hidden
					className='block max-w-none'
					style={{ width: toEm(LETTERS_WIDTH), height: '1em' }}
					viewBox={`0 -1 ${LETTERS_WIDTH} ${VIEW_HEIGHT}`}
				>
					{LETTERS.map(({ x, d }) => (
						<path key={x} fill={text} transform={`translate(${x} 0)`} d={d} />
					))}
				</svg>
			</span>
			<svg
				aria-hidden
				className='block shrink-0 transition-transform duration-200 motion-reduce:transition-none'
				style={{
					width: toEm(48),
					height: toEm(44),
					transform: collapsed ? 'rotate(-90deg) scale(1.3)' : undefined
				}}
				viewBox='0 0 48 44'
			>
				<path fill={right} d='M48 0V44H37V18L24 31V16L40 0Z' />
				<path fill={left} d='M0 0V44H11V18L24 31V16L8 0Z' />
				<path fill={tip} d='M11 39V44H0V28Z' />
			</svg>
			<span
				className={lettersClass}
				style={{
					width: collapsed ? 0 : toEm(LAST_LETTER_WIDTH),
					opacity: collapsed ? 0 : 1
				}}
			>
				<svg
					aria-hidden
					className='block max-w-none'
					style={{ width: toEm(LAST_LETTER_WIDTH), height: '1em' }}
					viewBox={`0 -1 ${LAST_LETTER_WIDTH} ${VIEW_HEIGHT}`}
				>
					<path
						fill={text}
						transform={`translate(${LAST_LETTER.x} 0)`}
						d={LAST_LETTER.d}
					/>
				</svg>
			</span>
		</span>
	);
};

export default SigmaLogo;
