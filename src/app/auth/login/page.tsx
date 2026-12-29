import Image from 'next/image';
import LoginForm from '@/components/auth/LoginForm';
import SigmaLogo from '@/components/common/SigmaLogo';

const LoginPage = async () => {
	return (
		<main className='min-h-screen flex flex-col items-center justify-center p-6'>
			<div className='grow grid md:grid-cols-2 items-center gap-4 max-md:gap-8 max-w-6xl max-md:max-w-lg w-full'>
				<div>
					<div className='mb-9 flex flex-col items-center gap-[18px] text-center'>
						<SigmaLogo className='text-5xl md:text-6xl' />
						<p className='text-sm md:text-base text-[#4A5B6E]'>
							Sistema Integrado de Gestión Manuarte
						</p>
					</div>
					<LoginForm />
				</div>
				<div className='relative hidden md:block md:h-full lg:p-12 p-8'>
					<Image
						src='/login.svg'
						className='w-full h-full object-contain'
						alt='login-image'
						width={1920}
						height={1920}
						priority
					/>
				</div>
			</div>
		</main>
	);
};

export default LoginPage;
