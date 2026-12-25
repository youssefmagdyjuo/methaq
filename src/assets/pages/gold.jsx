'use client'

import { useState } from "react"
// import NavBar from '../components/navBar';
export default function Gold() {
    // stats 
    const [goldWight, setgoldWight] = useState("")
    const [goldInput, setgoldInput] = useState("")
    const [nysap, setnysap] = useState(85)

    const weight = parseFloat(goldWight)
    const price = parseFloat(goldInput)
    const hasValidInputs =
        goldWight !== "" &&
        goldInput !== "" &&
        !Number.isNaN(weight) &&
        !Number.isNaN(price) &&
        weight >= 0 &&
        price > 0

    const totalMoney = hasValidInputs ? Number((price * weight).toFixed(2)) : ""
    let output = ""
    if (hasValidInputs) {
        if (weight >= nysap) {
            output = `مقدار الزكاة : ${Number(((price * weight) / 40).toFixed(2))}`
        } else {
            output = 'لم يبلغ نصاب الزكاة'
        }
    }

    return (
        <div>
            <h1 className="title">حساب زكاة الذهب</h1>
            <div className="money_container special">
                <p>اذا حال
                    عليها الحول - عام هجري- وجبت فيها الزكاة، ونصاب
                    الذهب:
                    1- الذهب عيار 24 نصابه: 85 جرامًا.
                    2- الذهب عيار 21 نصابه: 97 جرامًا.
                    3- الذهب عيار 18 نصابه: 113 جرامًا.
                    يقول أهل العلم أن الذهب المرتدي لا يجب فيه
                    الزكاة ويقول البعض الآخر انه يجب فية الزكاة</p>
                <div className="type_container ">
                    <label>عيار الذهب</label>
                    <div>
                        <label htmlFor='24'>24</label>
                        <input
                            id="24"
                            type="radio"
                            name="goldType"
                            value="24"
                            onChange={() => { setnysap(85) }}
                            checked={nysap === 85}
                        />

                        <label htmlFor='21'>21</label>
                        <input
                            id="21"
                            type="radio"
                            name="goldType"
                            value="21"
                            onChange={() => { setnysap(97) }}
                            checked={nysap === 97}
                        />

                        <label htmlFor='18'>18</label>
                        <input
                            id="18"
                            type="radio"
                            name="goldType"
                            value="18"
                            onChange={() => { setnysap(113) }}
                            checked={nysap === 113}
                        />
                    </div>
                </div>

                <div className="input_lable">
                    <label> الوزن بالجرام :</label>
                    <input
                        className="special"
                        type="number"
                        min="0"
                        value={goldWight}
                        onChange={(e) => {
                            setgoldWight(e.target.value)
                        }}
                    />
                </div>

                <div className="input_lable">
                    <label>سعر جرام الذهب :</label>
                    <input
                        className="special"
                        type="number"
                        min="0"
                        value={goldInput}
                        onChange={(e) => {
                            setgoldInput(e.target.value)
                        }}
                    />
                </div>

                <div className="input_lable">
                    <label>مقدار المبلغ :</label>
                    <div className="special">
                        {totalMoney}
                    </div>
                </div>

                <div className="output special">
                    <h1>{output}</h1>
                </div>
            </div>
            {/* <NavBar /> */}
        </div>
    )
}
