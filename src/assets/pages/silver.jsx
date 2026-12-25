'use client'
import { useState } from "react"
// import NavBar from '../components/navBar';
export default function Silver() {
    // stats 
    const [silverWight, setsilverWight] = useState("")
    const [silverInput, setsilverInput] = useState("")
    const nysap = 595

    const weight = parseFloat(silverWight)
    const price = parseFloat(silverInput)
    const hasValidInputs =
        silverWight !== "" &&
        silverInput !== "" &&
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
            <h1 className="title">حساب زكاة الفضة</h1>
            <div className="money_container special">
                <p>تشمل اواني فضية بيتية | مصنوعات يدوية | مجوهرات | ادوات ... عادة الفضة تكون 90% صافية لذا تأخذ 90% من الوزن الكلي ملحوظة : اقل نصاب لحساب زكاة الفضة هو 595 جرام</p>
                <div className="input_lable">
                    <label> الوزن بالجرام :</label>
                    <input
                        className="special"
                        type="number"
                        min="0"
                        value={silverWight}
                        onChange={(e) => {
                            setsilverWight(e.target.value)
                        }}
                    />
                </div>

                <div className="input_lable">
                    <label>سعر جرام الفضة :</label>
                    <input
                        className="special"
                        type="number"
                        min="0"
                        value={silverInput}
                        onChange={(e) => {
                            setsilverInput(e.target.value)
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
