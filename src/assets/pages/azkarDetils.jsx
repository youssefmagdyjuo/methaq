'use client'
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import azkarData from '../components/azkar.json'
import Notfound from './notfound'

export default function AzkarDetils() {
    const { zekrId } = useParams()
    const zekr = azkarData.find((z) => z.id === parseInt(zekrId, 10))

    // array includes objects ...every object has a count and id(card)
    const [all_count, setAll_count] = useState(() =>
        zekr
            ? zekr.content.map((z) => ({
                  count: z.count,
                  id: z.id,
              }))
            : []
    )

    useEffect(() => {
        if (zekr) {
            setAll_count(
                zekr.content.map((z) => ({
                    count: z.count,
                    id: z.id,
                }))
            )
        }
    }, [zekr])

    if (!zekr) {
        return <Notfound />
    }

    function changeCount(id) {
        setAll_count((prev) =>
            prev.map((z) => {
                if (z.id === id && z.count > 0) {
                    return { ...z, count: z.count - 1 }
                }
                return z
            })
        )
    }

    return (
        <div className='zekr_detils_container'>
            <h1 className='title'>{zekr.title}</h1>
            <div className='cards_countainer'>
                {
                    zekr.content.map((item, index) => {
                        const currentCount = all_count[index]?.count ?? item.count
                        return (
                            <div key={item.id} className="card">
                                <div
                                    className="count"
                                    style={currentCount === 0 ? { color: '#999' } : undefined}
                                    onClick={() => {
                                        changeCount(item.id)
                                    }}
                                >
                                    {currentCount < 10 ? `0${currentCount}` : currentCount}
                                </div>
                                <div className="content">
                                    {item.start && <h5>{item.start}</h5>}
                                    <p>{item.text}</p>
                                    {item.description && (
                                        <small className="description">
                                            {item.description}
                                        </small>
                                    )}
                                </div>
                            </div>
                        )
                    })
                }
            </div>
        </div>
    )
}
