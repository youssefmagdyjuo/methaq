// 'use client'
import { Link, useLocation, useNavigate } from 'react-router-dom';

const BASE_URL = import.meta.env.BASE_URL;

export default function NavBar() {
    const navigate = useNavigate();
    const { pathname } = useLocation();

    const handleLocationClick = () => {
        const toggleSelecters = () => {
            const selecters = document.querySelector('.selecters');
            if (selecters) {
                selecters.classList.toggle('selecter_active');
                selecters.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        };

        if (pathname !== '/') {
            navigate('/');
            setTimeout(toggleSelecters, 100);
        } else {
            toggleSelecters();
        }
    };

    return (
        <div className='navbar'>
            <Link to={'/azkar'}>
            <div className='nav_elment_container'>
                <div className='kbla'>
                        <img src={`${BASE_URL}imgs/kbla.webp`} alt='أذكار' />
                </div>
                <h4>
                أذكار
                </h4>
            </div>
            </Link>
            <Link to={'/zakah'}>
                <div className='nav_elment_container'>
                <div className='zakaah'>
                        <img src={`${BASE_URL}imgs/zakah.webp`} alt='الزكاة' />
                </div>
                <h4>الزكاة</h4>
                </div>
            </Link>
            <Link to={'/'}>
            <div className='nav_elment_container'>
                <div className='home'>
                        <img src={`${BASE_URL}imgs/home.webp`} alt='الرئيسية' />
                </div>
                <h4>
                الرئيسية
                </h4>
            </div>
            </Link>
            <Link to={'/sbha'}>
            <div className='nav_elment_container'>
                <div className='sbha'>
                        <img src={`${BASE_URL}imgs/sbha.webp`} alt='السبحة' />
                </div>
                <h4>
                السبحة
                </h4>
            </div>
            </Link>
            <div className='nav_elment_container' onClick={handleLocationClick}>
                <div className='location'>
                <img src={`${BASE_URL}imgs/location.webp`} alt='الموقع' />
                </div>
                <h4>
                الموقع
                </h4>
            </div>
        </div>
    )
}
