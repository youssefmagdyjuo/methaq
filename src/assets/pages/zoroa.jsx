'use client'
import { useState } from "react"
// import NavBar from '../components/navBar';
export default function Zoroa() {
    // stats 
    const [moneyInput, setMoneyInput] = useState("")
    const [calcType, setCalcType] = useState(5)

    const amount = parseFloat(moneyInput)
    const output =
        moneyInput !== "" && !Number.isNaN(amount) && amount >= 0
            ? `مقدار الزكاة : ${Number(((amount * calcType) / 100).toFixed(2))}`
            : ""

    return (
        <div>
            <h1 className="title">حساب زكاة الزروع و الثمار</h1>
            <div className="money_container special">
                <p>
                    تخرج الزكاة يوم حصادها اذا بلغت النصاب المقدر ب5 اوسق او ما يعادل 300 صاع
                </p>
                <div className="type_container ">
                    <label>نوع الري : </label>
                    <div>
                        <label htmlFor='r'>مطر</label>
                        <input
                            id="r"
                            type="radio"
                            name="goldType"
                            value="r"
                            onChange={() => { setCalcType(10) }}
                            checked={calcType === 10}
                        />

                        <label htmlFor='m'>صناعي</label>
                        <input
                            id="m"
                            type="radio"
                            name="goldType"
                            value="m"
                            onChange={() => { setCalcType(5) }}
                            checked={calcType === 5}
                        />

                        <label htmlFor='mix'>مختلط</label>
                        <input
                            id="mix"
                            type="radio"
                            name="goldType"
                            value="mix"
                            onChange={() => { setCalcType(7.5) }}
                            checked={calcType === 7.5}
                        />
                    </div>
                </div>

                <div className="input_lable">
                    <label>مقدار المبلغ :</label>
                    <input
                        className="special"
                        type="number"
                        min="0"
                        value={moneyInput}
                        onChange={(e) => {
                            setMoneyInput(e.target.value)
                        }}
                    />
                </div>

                <div className="output special">
                    <h1>{output}</h1>
                </div>
            </div>
            {/* <NavBar /> */}
        </div>
    )
}
