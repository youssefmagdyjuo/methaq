"use client";
import data from "./data.json";
import "./mainContent.css";
import Prayer from "./prayer";
import { useEffect, useState } from "react";
import axios from "axios";
import moment from "moment";
import "moment/dist/locale/ar-ma";
moment.locale("ar-ma");
// import Kebla from './kebla';

const BASE_URL = import.meta.env.BASE_URL;
const API_URL = `https://api.opencagedata.com/geocode/v1/json?`;
const apiKey = "9a1b3d0f87a24eb486288bbceae2bb9d";

const allPryers = [
    { nameEn: "Fajr", nameAr: "الفجر" },
    { nameEn: "Sunrise", nameAr: "الشروق" },
    { nameEn: "Dhuhr", nameAr: "الظهر" },
    { nameEn: "Asr", nameAr: "العصر" },
    { nameEn: "Maghrib", nameAr: "المغرب" },
    { nameEn: "Isha", nameAr: "العشاء" },
];

const cleanTime = (timeStr) => (timeStr ? String(timeStr).split(" ")[0] : "00:00");
const pad2 = (n) => String(Math.max(0, Math.floor(n))).padStart(2, "0");

export default function MainContent() {
    /*====================== ALL STATUS ====================  */
    // Country
    const [country, setcountry] = useState({
        countryEn: "eg",
        countryAr: "مصر",
    });
    // City
    const [city, setCity] = useState({
        nameAr: "القاهرة",
        nameEn: "Cairo",
    });
    // Timer as GUI line
    const [theDiff_between_2prayer, setTheDiff_between_2prayer] = useState(0);
    const [
        theDiff_between_now_and_nextprayer,
        setTheDiff_between_now_and_nextprayer,
    ] = useState(0);
    const [timer_GUI, setTimer_GUI] = useState(0);
    // Avalibl cities in the choosen country
    const [avaliblcities, set_avaliblcities] = useState([
        { nameEn: 'Alexandria', nameAr: 'الإسكندرية' },
        { nameEn: 'Cairo', nameAr: "القاهرة" },
        { nameEn: 'Ismailia', nameAr: "الاسماعيلية" },
        { nameEn: 'Gizeh', nameAr: "الجيزة" },
        { nameEn: 'Aswan', nameAr: "أسوان" },
        { nameEn: 'Luxor', nameAr: "الأقصر" },
        { nameEn: 'Damanhur', nameAr: "دمنهور" },
        { nameEn: 'Shubra El-Kheima', nameAr: "شبرا الخيمة" },
        { nameEn: 'Port Said', nameAr: "بور سعيد" },
    ]);
    // Prayers times
    const [timings, setTimings] = useState({
        Fajr: "00:00",
        Sunrise: "00:00",
        Dhuhr: "00:00",
        Asr: "00:00",
        Maghrib: "00:00",
        Isha: "00:00",
    });
    // Current date as meladi
    const [toDay, setToDay] = useState(() => moment().format("Do MMM YYYY"));
    // Current date as hgry
    const [hgry, setHgry] = useState({});
    // Timer
    const [timer, setTimer] = useState("00 : 00 : 00");
    // Next prayer
    const [nexPrayerIndex, setNextPrayerIndex] = useState(0);

    /*====================== GET LOCATION ====================  */
    const myData = data; // get data from json file AS array of objects

    // get long and lat
    useEffect(() => {
        let isMounted = true;

        const fetchLocation = async (lat, lon) => {
            try {
                const response = await axios.get(
                    `${API_URL}q=${lat}+${lon}&key=${apiKey}`
                );
                const result = response.data?.results?.[0];
                if (!result?.components || !isMounted) return;

                const components = result.components;
                const iso = (components.country_code || "").toLowerCase();
                const countryName = components.country || "";
                const cityName =
                    components.city ||
                    components.town ||
                    components.state ||
                    components.county ||
                    "";

                // search for user's location in myData array
                const user_location_object = myData.find(
                    (c) => c.countryEn.toLowerCase() === iso
                );

                // if location is't included in myData array put info in english
                if (!user_location_object) {
                    if (iso && cityName) {
                        setcountry({ countryEn: iso, countryAr: countryName || iso });
                        setCity({ nameEn: cityName, nameAr: cityName });
                    }
                }
                // if location is included in myData array
                else {
                    setcountry({
                        countryEn: user_location_object.countryEn,
                        countryAr: user_location_object.countryAr,
                    });
                    set_avaliblcities(user_location_object.cities);
                    const city_curentOpject = user_location_object.cities.find(
                        (item) => item.nameEn.toLowerCase() === cityName.toLowerCase()
                    );
                    if (city_curentOpject) {
                        setCity({
                            nameEn: city_curentOpject.nameEn,
                            nameAr: city_curentOpject.nameAr,
                        });
                    } else if (cityName) {
                        setCity({ nameEn: cityName, nameAr: cityName });
                    } else {
                        setCity({
                            nameEn: user_location_object.capetal.nameEn,
                            nameAr: user_location_object.capetal.nameAr,
                        });
                    }
                }
            } catch (error) {
                console.error("Error fetching location name:", error);
            }
        };

        if ("geolocation" in navigator) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    fetchLocation(latitude, longitude);
                },
                (error) => console.error("Error getting location:", error),
                { timeout: 8000 }
            );
        }

        return () => {
            isMounted = false;
        };
    }, [myData]);

    // handel coutry function
    const handelcoutry = (e) => {
        const country_curentOpject = myData.find((c) => {
            return c.countryEn === e.target.value;
        });
        if (!country_curentOpject) return;
        setcountry({
            countryEn: country_curentOpject.countryEn,
            countryAr: country_curentOpject.countryAr,
        });
        set_avaliblcities(country_curentOpject.cities);
        setCity({
            nameEn: country_curentOpject.capetal.nameEn,
            nameAr: country_curentOpject.capetal.nameAr,
        });
    };

    // api request to get timings by city and country
    useEffect(() => {
        if (!country.countryEn || !city.nameEn) return;
        let isActive = true;

        const getTimings = async () => {
            try {
                const respons = await axios.get(
                    `https://api.aladhan.com/v1/timingsByCity?country=${encodeURIComponent(
                        country.countryEn
                    )}&city=${encodeURIComponent(city.nameEn)}`
                );
                if (!isActive) return;
                const apiData = respons.data?.data;
                if (!apiData?.timings) return;

                // update state after api response
                setTimings({
                    Fajr: cleanTime(apiData.timings.Fajr),
                    Sunrise: cleanTime(apiData.timings.Sunrise),
                    Dhuhr: cleanTime(apiData.timings.Dhuhr),
                    Asr: cleanTime(apiData.timings.Asr),
                    Maghrib: cleanTime(apiData.timings.Maghrib),
                    Isha: cleanTime(apiData.timings.Isha),
                });
                const dateInHgry = {
                    day: apiData.date.hijri.day,
                    month: apiData.date.hijri.month.ar,
                    year: apiData.date.hijri.year,
                };
                setHgry(dateInHgry);
            } catch (error) {
                console.error("Error fetching prayer timings:", error);
            }
        };

        getTimings();
        return () => {
            isActive = false;
        };
    }, [city.nameEn, country.countryEn]);

    // handle city function
    const handlCity = (e) => {
        const city_curentOpject = avaliblcities.find((item) => {
            return item.nameEn === e.target.value;
        });
        if (city_curentOpject) {
            setCity(city_curentOpject);
        }
    };

    // using timer
    useEffect(() => {
        if (timings.Fajr === "00:00") return;

        const setUpCountDownTimer = () => {
            // time now
            const momentNow = moment();

            let nextPrayer = 0;
            let lastPrayer = 5;
            // check which the next prayer is
            if (
                momentNow.isAfter(moment(timings.Fajr, "HH:mm")) &&
                momentNow.isBefore(moment(timings.Sunrise, "HH:mm"))
            ) {
                nextPrayer = 1;
                lastPrayer = 0;
            } else if (
                momentNow.isAfter(moment(timings.Sunrise, "HH:mm")) &&
                momentNow.isBefore(moment(timings.Dhuhr, "HH:mm"))
            ) {
                nextPrayer = 2;
                lastPrayer = 1;
            } else if (
                momentNow.isAfter(moment(timings.Dhuhr, "HH:mm")) &&
                momentNow.isBefore(moment(timings.Asr, "HH:mm"))
            ) {
                nextPrayer = 3;
                lastPrayer = 2;
            } else if (
                momentNow.isAfter(moment(timings.Asr, "HH:mm")) &&
                momentNow.isBefore(moment(timings.Maghrib, "HH:mm"))
            ) {
                nextPrayer = 4;
                lastPrayer = 3;
            } else if (
                momentNow.isAfter(moment(timings.Maghrib, "HH:mm")) &&
                momentNow.isBefore(moment(timings.Isha, "HH:mm"))
            ) {
                nextPrayer = 5;
                lastPrayer = 4;
            } else {
                nextPrayer = 0;
                lastPrayer = 5;
            }
            setNextPrayerIndex(nextPrayer);

            // timer part with next prayer
            const nextObject = allPryers[nextPrayer];
            const nextPrayerTime = timings[nextObject.nameEn];
            const nextPrayerTimeMoment = moment(nextPrayerTime, "HH:mm");
            // الوقت المتبقي بين الوقت الحالي والصلاة القادمة
            let remainingtTime = nextPrayerTimeMoment.diff(momentNow);
            if (remainingtTime < 0) {
                const midnigthDiff = moment("23:59:59", "HH:mm:ss").diff(momentNow);
                const faher_midnigthDiff = nextPrayerTimeMoment.diff(
                    moment("00:00:00", "HH:mm:ss")
                );
                remainingtTime = midnigthDiff + faher_midnigthDiff;
            }
            setTheDiff_between_now_and_nextprayer(remainingtTime);

            // صيغة مفهومة
            const duration_remainingtTime = moment.duration(remainingtTime);
            setTimer(
                `${pad2(duration_remainingtTime.seconds())} : ${pad2(
                    duration_remainingtTime.minutes()
                )} : ${pad2(duration_remainingtTime.hours())}`
            );

            // know what the last prayer is
            const lastObject = allPryers[lastPrayer];
            const lastPrayerTime = timings[lastObject.nameEn];
            const lastPrayerTimeMoment = moment(lastPrayerTime, "HH:mm");
            // الوقت المتبقي بين الصلاة السابقة والصلاة القادمة
            let diff_time = nextPrayerTimeMoment.diff(lastPrayerTimeMoment);
            if (diff_time < 0) {
                const midnigthDiff = moment("23:59:59", "HH:mm:ss").diff(
                    lastPrayerTimeMoment
                );
                const faher_midnigthDiff = nextPrayerTimeMoment.diff(
                    moment("00:00:00", "HH:mm:ss")
                );
                diff_time = midnigthDiff + faher_midnigthDiff;
            }
            setTheDiff_between_2prayer(diff_time);
        };

        setUpCountDownTimer();
        const t = moment();
        setToDay(t.format("Do MMM YYYY"));

        const x = setInterval(() => {
            setUpCountDownTimer();
        }, 1000);

        return () => {
            clearInterval(x);
        };
    }, [timings]);

    useEffect(() => {
        if (theDiff_between_2prayer > 0) {
            const pct =
                (theDiff_between_now_and_nextprayer / theDiff_between_2prayer) * 100;
            setTimer_GUI(Math.min(100, Math.max(0, pct)));
        }
    }, [theDiff_between_now_and_nextprayer, theDiff_between_2prayer]);

    const closeSelecters = () => {
        document.querySelector(".selecters")?.classList.remove("selecter_active");
    };

    // ______________________________________________________Main Return_________________________________________________
    return (
        <div>
            {/* <Kebla /> */}
            <div className="mainContent_container">
                {/*====================== HEADER ====================  */}
                <section onClick={closeSelecters} className="header">
                    {/*div->> date and location */}
                    <div className="header_rigth">
                        <div className="date">
                            <p>{toDay}</p> {/*date meladi */}
                            {hgry.day && (
                                <p>{`${hgry.day} ${hgry.month} ${hgry.year}`}</p>
                            )}
                        </div>
                        {country.countryAr && city.nameAr ? (
                            <h1>
                                {country.countryAr} | {city.nameAr}
                            </h1>
                        ) : (
                            <h1>جارٍ تحديد موقعك...</h1>
                        )}
                    </div>
                    {/*div->> next prayer and timer */}
                    <div className="header_left">
                        <h2>متبقي على {allPryers[nexPrayerIndex].nameAr}</h2>
                        <h1>{timer}</h1>
                        <div className="timer_GUI">
                            <div
                                style={{
                                    backgroundColor: "#fff",
                                    width: `${timer_GUI}%`,
                                    height: "100%",
                                    borderRadius: "10rem",
                                    transition: "0.5s",
                                }}
                            ></div>
                        </div>
                    </div>
                </section>
                {/*====================== PRAYER CARDS ====================  */}
                <div onClick={closeSelecters} className="cards">
                    <Prayer time={timings.Fajr} name="الفجر" imge={`${BASE_URL}imgs/fgr.webp`} />
                    <Prayer
                        time={timings.Sunrise}
                        name="الشروق"
                        imge={`${BASE_URL}imgs/Sunrise.webp`}
                    />
                    <Prayer time={timings.Dhuhr} name="الظهر" imge={`${BASE_URL}imgs/duhr.webp`} />
                    <Prayer time={timings.Asr} name="العصر" imge={`${BASE_URL}imgs/asr.webp`} />
                    <Prayer time={timings.Maghrib} name="المغرب" imge={`${BASE_URL}imgs/mgrb.webp`} />
                    <Prayer time={timings.Isha} name="العشاء" imge={`${BASE_URL}imgs/isha.webp`} />
                </div>
                {/*====================== SELECTOR ====================  */}
                <div className="selecters">
                    {/* choose your country*/}
                    <div>
                        <label className="select" htmlFor="country">
                            <select
                                id="country"
                                required
                                value={country.countryEn}
                                onChange={handelcoutry}
                            >
                                <option disabled value="">
                                    البلد
                                </option>
                                {
                                    // create <option> to every country in array (myData)
                                    myData.map((c) => {
                                        return (
                                            <option key={c.countryEn} value={c.countryEn}>
                                                {c.countryAr}
                                            </option>
                                        );
                                    })
                                }
                            </select>
                            <svg>
                                <use xlinkHref="#select-arrow-down" />
                            </svg>
                        </label>
                        <svg className="sprites">
                            <symbol id="select-arrow-down" viewBox="0 0 10 6">
                                <polyline points="1 1 5 5 9 1" />
                            </symbol>
                        </svg>
                    </div>
                    {/* choose your city*/}
                    <div>
                        <label className="select" htmlFor="city">
                            <select
                                id="city"
                                required
                                value={city.nameEn}
                                onChange={handlCity}
                            >
                                <option disabled value="">
                                    المدينة
                                </option>
                                {
                                    // create <option> to every city in all cities array (avaliblcities)
                                    avaliblcities.map((item) => {
                                        return (
                                            <option key={item.nameEn} value={item.nameEn}>
                                                {item.nameAr}
                                            </option>
                                        );
                                    })
                                }
                            </select>
                            <svg>
                                <use xlinkHref="#select-arrow-down" />
                            </svg>
                        </label>
                    </div>
                </div>
            </div>
        </div>
    );
}
