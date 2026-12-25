
export default function Prayer({ name, time, imge }) {
    return (
        <div className='prayerCard'>
            <div className="prayerImg">
                <img src={imge} alt={name} decoding="async" style={{ width: '100%' }} />
            </div>
            <h3 className="prayerName">
                {name}
            </h3>
            <h1 className="prayerTime">
                {time}
            </h1>
        </div>
    );
}