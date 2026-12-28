function formatTime12h(time24) {
    if (!time24 || time24 === '00:00' || !time24.includes(':')) {
        return { display: time24 || '00:00', period: '' };
    }
    const [hStr, mStr] = time24.split(':');
    const hours = parseInt(hStr, 10);
    if (Number.isNaN(hours)) {
        return { display: time24, period: '' };
    }
    const period = hours >= 12 ? 'PM' : 'AM';
    const h12 = hours % 12 === 0 ? 12 : hours % 12;
    return {
        display: `${String(h12).padStart(2, '0')}:${mStr}`,
        period,
    };
}

export default function Prayer({ name, time, imge }) {
    const { display, period } = formatTime12h(time);

    return (
        <div className='prayerCard'>
            <div className="prayerImg">
                <img src={imge} alt={name} decoding="async" style={{ width: '100%' }} />
            </div>
            <h3 className="prayerName">
                {name}
            </h3>
            <h1 className="prayerTime" dir="ltr">
                <span>{display}</span>
                {period && <span className="prayerPeriod">{period}</span>}
            </h1>
        </div>
    );
}