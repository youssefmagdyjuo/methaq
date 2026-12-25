import { Link } from 'react-router-dom';

const BASE_URL = import.meta.env.BASE_URL;

const allZakah = [
    {
        id: 'money',
        name: "المال",
        img: `${BASE_URL}imgs/money.webp`,
    },
    {
        id: 'gold',
        name: "الذهب",
        img: `${BASE_URL}imgs/gold.webp`
    },
    {
        id: 'silver',
        name: "الفضة",
        img: `${BASE_URL}imgs/silver.webp`,
    },
    {
        id: 'zoroa',
        name: "الزروع والثمار",
        img: `${BASE_URL}imgs/zoroa.webp`,
    },
]

export default function Zakah() {
    return (
        <div>
            <h1 className='title'>الزكاة</h1>
            <div className='zakah_container'>
                {
                    allZakah.map((z) => {
                        return (
                            <Link to={`/zakah/${z.id}`} key={z.id}>
                                <div className='type special'>
                                    <h1>{z.name}</h1>
                                    <div className='img'>
                                        <img src={z.img} alt={z.name} decoding="async" />
                                    </div>
                                </div>
                            </Link>
                        )
                    })
                }
            </div>
            {/* <NavBar /> */}
        </div>
    )
}
