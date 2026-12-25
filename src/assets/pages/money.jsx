'use client'
import { useState } from "react"
// import NavBar from '../components/navBar';
export default function Money() {
    // stats 
    const [moneyInput, setMoneyInput] = useState("")
    const [goldInput, setGoldInput] = useState("")
    const [calcType, setCalcType] = useState(85)

    const money = parseFloat(moneyInput)
    const gramPrice = parseFloat(goldInput)
    const nysap = gramPrice * calcType

    let output = ""
    if (moneyInput !== "" && goldInput !== "" && !Number.isNaN(money) && !Number.isNaN(gramPrice) && money >= 0 && gramPrice > 0) {
        if (money >= nysap) {
            output = `مقدار الزكاة : ${Number((money / 40).toFixed(2))}`
        } else {
            output = 'لا يجوز التزكي بالمبلغ'
        }
    }

    return (
        <div>
            <h1 className="title">حساب زكاة المال</h1>
            <div className="money_container special">
                <p>يجوز على المال الزكاة اذا مر عليه الحول (اي عام هجري كامل) ويجب ان يكون وصل النصاب اما 85 جرام ذهب عيار 24 او 595 جرام فضة عيار</p>

                <div className="type_container ">
                    <label>طريقة الحساب</label>
                    <div>
                        <label htmlFor='goldCalc'>ذهب</label>
                        <input
                            type='radio'
                            name="typeOfCalc"
                            value='gold'
                            id="goldCalc"
                            checked={calcType === 85}
                            onChange={() => { setCalcType(85) }}
                        />

                        <label htmlFor='silverCalc'>فضة</label>
                        <input
                            type='radio'
                            name="typeOfCalc"
                            value='silver'
                            id="silverCalc"
                            checked={calcType === 595}
                            onChange={() => { setCalcType(595) }}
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
                <div className="input_lable">
                    <label>
                        {calcType === 85 ? 'سعر جرام الذهب عيار 24' : 'سعر جرام الفضة عيار 99.9'}:
                    </label>
                    <input
                        className="special"
                        type="number"
                        min="0"
                        value={goldInput}
                        onChange={(e) => {
                            setGoldInput(e.target.value)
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
