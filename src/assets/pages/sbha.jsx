import { useEffect, useState } from 'react'

const STORAGE_KEY = 'methaq_sbha_count'

export default function Sbha() {
    const [count, setCount] = useState(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY)
            const parsed = saved ? parseInt(saved, 10) : 0
            return Number.isNaN(parsed) ? 0 : parsed
        } catch {
            return 0
        }
    })

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, String(count))
        } catch {
            // ignore storage errors
        }
    }, [count])

    return (
        <div className='sbha_container'>
            <div className='sbha'>
                <button
                    type='button'
                    aria-label='تصفير العداد'
                    title='تصفير العداد'
                    onClick={() => setCount(0)}
                >
                </button>
                <div
                    className='clicker'
                    role='button'
                    tabIndex={0}
                    onClick={() => setCount((c) => c + 1)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            setCount((c) => c + 1)
                        }
                    }}
                >
                    {count}
                </div>
            </div>
        </div>
    )
}
