// 'use client'
import { useState } from 'react';
import { Link } from 'react-router-dom';
import QiblaCompass from './kebla';

const BASE_URL = import.meta.env.BASE_URL;

export default function NavBar() {
    const [qiblaOpen, setQiblaOpen] = useState(false);

    return (
        <>
            <div className='navbar'>
                <Link to={'/azkar'}>
                    <div className='nav_elment_container'>
                        <div className='azkar_icon'>
                            <img src={`${BASE_URL}imgs/azkar.webp`} alt='أذكار' />
                        </div>
                        <h4>أذكار</h4>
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
                        <h4>الرئيسية</h4>
                    </div>
                </Link>
                <Link to={'/sbha'}>
                    <div className='nav_elment_container'>
                        <div className='sbha'>
                            <img src={`${BASE_URL}imgs/sbha.webp`} alt='السبحة' />
                        </div>
                        <h4>السبحة</h4>
                    </div>
                </Link>
                <div
                    className='nav_elment_container'
                    role='button'
                    tabIndex={0}
                    onClick={() => setQiblaOpen(true)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setQiblaOpen(true);
                        }
                    }}
                >
                    <div className='kbla'>
                        <img src={`${BASE_URL}imgs/kbla.webp`} alt='القبلة' />
                    </div>
                    <h4>القبلة</h4>
                </div>
            </div>
            <QiblaCompass isOpen={qiblaOpen} onClose={() => setQiblaOpen(false)} />
        </>
    );
}
