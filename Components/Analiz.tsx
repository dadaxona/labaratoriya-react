'use client'

import { Api, helpFunctions } from '@/app/Api';
import React, { useEffect, useState } from 'react'
import {
    PieChart, 
    Pie, 
    Cell, 
    Tooltip, 
    Legend, 
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    ResponsiveContainer } from "recharts";
import {

} from "recharts";


import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
const todayData = new Date();

const formatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Tashkent",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const today = formatter.format(todayData);
const [yyyy, mm, dd] = today.split('-');

interface StaffData {
    Ism: string,
    Familiya: string,
    Sharif: string,
    Smen: string,
    Ish: string,
    Tugash: string,
    Kirish: string,
    Sana: string
}
type AnalizProps = {
  setPagesFn: (type: any) => void;
};
export default function Analiz({ setPagesFn }: AnalizProps) {
    const [superId, setSuperId] = useState<number | string>('')
    const [staffcount, setStaffCount] = useState<number>(0)
    const [staffresult, setStaffResult] = useState<number>(0)
    const [staffresult2, setStaffResult2] = useState<number>(0)
    const [admins, setAdmins] = useState<number>(0)
    const [changes, setChanges] = useState<number>(0)
    const [controls, setControls] = useState<number>(0)
    const [devices, setDevices] = useState<number>(0)
    const [rememberMe, setRememberMe] = useState<boolean>(false)

    const [getsmena, setSmena] = useState<any>([])
    const [statistika, setStatistikas] = useState<any>([])
    const [setvertical, setVertical] = useState<any>([])
    const [getstat, setpagestudent] = useState<number>(1)
    const [changeId, setChangeId] = useState<string>('')
    const [changedate, setchangedate] = useState<string>(today)
    const alls = staffcount - staffresult;
    const dataChart = [
        { name: "Umumiy xodimlar", value: staffcount },
        { name: "Kelganlar", value: staffresult },
        { name: "Kelmaganlar", value: alls < 0 ? 0 : alls },
    ];
    const COLORS = ["#008e18ff", "#00adc4ff", "#FF0000"]; 

    const storeg = () => {
        const data = sessionStorage.getItem('id') || ''
        return {id: data};
    }

    const getData = async (changedate: string = '') => {
        const resultJson = storeg();
        const superId = helpFunctions.decrypted_sha256(resultJson.id);
        setSuperId(Number(superId))
        const respon = await Api.show('change/get/', Number(superId))
        if (respon && respon.data.statusCode === 200) {
            setSmena(respon.data.items)
            setChangeId(respon.data.items[0]?.id)
            const changeIdC = helpFunctions.encrypted_sha256(respon.data.items[0]?.id);
            helpFunctions.storage("changeId", changeIdC);            
            const res = await Api.query_params('analiz/count/', Number(superId), `?date=${changedate}&smen=${respon.data.items[0]?.id}&fal=${rememberMe}`)
            
            if (res && res.data.statusCode === 200) {
                setStaffCount(res.data.items?.Staffs.length || 0)
                setStaffResult(res.data?.analiz.length || 0)
                setAdmins(res.data.items?.Admins.length || 0)
                setChanges(res.data.items?.Changes.length || 0)
                setControls(res.data.items?.Controls.length || 0)
                setDevices(res.data.items?.Devices.length || 0)
            }
            await getData2(String(respon.data.items[0]?.id), changedate)
            await getData3(String(respon.data.items[0]?.id), changedate)
        }
    }
    
    const getData2 = async (changeId: string = '', changedate: string) => {
        const resultJson = storeg();
        const superId = helpFunctions.decrypted_sha256(resultJson.id);
        setSuperId(Number(superId))
        const res = await Api.query_params('analiz/get/', Number(superId), `?page=${getstat}&limit=10&date=${changedate}&smen=${changeId}&fal=${rememberMe}`)
        if (res && res.data.statusCode === 200) {
            setStatistikas(res.data.items || [])
        }
    }
    
    const getData3 = async (changeId: string = '', changedate: string) => {
        const resultJson = storeg();
        const superId = helpFunctions.decrypted_sha256(resultJson.id);
        setSuperId(Number(superId))
        const res = await Api.query_params('analiz/findAllStaffNocam/', Number(superId), `?date=${changedate}&smen=${changeId}`)
        if (res && res.data.statusCode === 200) {
            setStaffResult2(res.data.count || 0)
        }
    }

    const setChangeFn = async (changeId: string = '') => {
        setChangeId(changeId)
        const changeIdC = helpFunctions.encrypted_sha256(changeId);
        helpFunctions.storage("changeId", changeIdC);
        const res = await Api.query_params('analiz/count/', Number(superId), `?date=${changedate}&smen=${changeId}`)
        if (res && res.data.statusCode === 200) {
            setStaffCount(res.data.items?.Staffs.length || 0)
            setStaffResult(res.data?.analiz.length || 0)
            setAdmins(res.data.items?.Admins.length || 0)
            setChanges(res.data.items?.Changes.length || 0)
            setControls(res.data.items?.Controls.length || 0)
            setDevices(res.data.items?.Devices.length || 0)
        }
        await getData2(changeId, changedate)
        await getData3(changeId, changedate)
    }

    const setPageProps = async (pag: string) => {
        setPagesFn(pag)
    }

    
    const statistikaPageApi = async (item : any, p: number, rememberMe: boolean) => {
        const res = await Api.query_params('analiz/get/', item.id, `?page=${p}&limit=10&date=${changedate}&smen=${changeId}&fal=${rememberMe}`)
        if (res && res.data.statusCode === 200) {
            setStatistikas(res.data.items || [])
        }
    }

    const previousPageStudent = async () => {
        if (getstat > 1) {
            const newPage = getstat - 1;
            setpagestudent(newPage);
            await statistikaPageApi({id: superId}, newPage, rememberMe);
        }
    };

    const nextPageStudent = async () => {
        const newPage = getstat + 1;
        setpagestudent(newPage);
        await statistikaPageApi({id: superId}, newPage, rememberMe);
    };

    const setRememberMeFn = async (val: boolean) => {
        setRememberMe(val)
        await statistikaPageApi({id: superId}, getstat, val);
    }

    const allTime = (totalSeconds: number) => {
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const hh = String(hours).padStart(2, "0");
        const mm = String(minutes).padStart(2, "0");
        return `${hh}:${mm}`;
    }

    const allTime2 = (time: string, time2: string, smen: string) => {
        if (time && time2) {
            if (smen === 'Kun') {
                const startTime = time;
                const endTime = time2;

                const today = new Date();
                const [startHour, startMinute] = startTime.split(":").map(Number);
                const startDate = new Date(today.getFullYear(), today.getMonth(), today.getDate(), startHour, startMinute);

                const [endHour, endMinute] = endTime.split(":").map(Number);
                const endDate = new Date(today.getFullYear(), today.getMonth(), today.getDate(), endHour, endMinute);
                
                const diffMs = Number(endDate) - Number(startDate);
                const totalSeconds = Math.floor(diffMs / 1000);
                const hours = Math.floor(totalSeconds / 3600);
                const minutes = Math.floor((totalSeconds % 3600) / 60);

                return `${hours}:${minutes}`
            } else {
                const startTime = time;
                const endTime = time2;

                const today = new Date();
                const [endHour, endMinute] = endTime.split(":").map(Number);
                const endDate = new Date(today.getFullYear(), today.getMonth(), today.getDate(), endHour, endMinute);

                const yesterday = new Date(today);
                yesterday.setDate(today.getDate() - 1);
                const [startHour, startMinute] = startTime.split(":").map(Number);
                const startDate = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate(), startHour, startMinute);

                const diffMs = Number(endDate) - Number(startDate);
                const totalSeconds = Math.floor(diffMs / 1000);
                const hours = Math.floor(totalSeconds / 3600);
                const minutes = Math.floor((totalSeconds % 3600) / 60);
                return `${hours}:${minutes}`
            }
        } else {
            return '00:00';
        }
    }

    const excel = async () => {
        const arr: StaffData[] = [];
        const res = await Api.query_params('analiz/excelapi/', Number(superId), `?date=${changedate}&smen=${changeId}&paydate=${yyyy}-${mm}&fal=${rememberMe}`)
        if (res && res.data.statusCode === 200 && res.data.items.length > 0) {
            res.data.items.map((item: any) => {
                arr.push({
                    "Ism": item?.name,
                    "Familiya": item?.lastname,
                    "Sharif": item?.middlename,
                    "Smen": item?.Staff.Change.smen,
                    "Ish": item?.Staff.Change.time,
                    "Tugash": item?.Staff.Change.time2,
                    "Kirish": item?.time,
                    "Sana": format_data(item?.day),
                })
            })
            const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(arr);
            const workbook: XLSX.WorkBook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, "Xodimlar");
            const excelBuffer: ArrayBuffer = XLSX.write(workbook, {
                bookType: "xlsx",
                type: "array",
            });
            const file = new Blob([excelBuffer], {
                type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            });
            saveAs(file, "Xodimlar.xlsx");
        }
    }

    const url_fn = () => {
        return helpFunctions.get_url()
    }

    const changeDte = async (date: string) => {
        setchangedate(date)
        await getData(date)
    }

    const sortFn = async () => {
        let arr: any[] = [];
        const resultJson = storeg();
        const superId = helpFunctions.decrypted_sha256(resultJson.id);
        setSuperId(Number(superId))
        const res = await Api.show('pay/sort/', Number(superId))
        if (res && res.data.statusCode === 200) {
            res.data.items.map((item: any) => {
                arr.push({
                    name: `${item.Staff.name} ${item.Staff.lastname}`,
                    value: Number(item.all),
                })
            })
            setVertical(arr)
        }
    }

    const format_fn = (n: number) => {
        return new Intl.NumberFormat("en-US").format(n)
    }
    
    const format_data = (date: string) => {
        if (date) {
            const [y, m, d] = date.split('-')
            return `${d}-${m}-${y}`;
        } else {
            return '00-00-0000';
        }
    }

    const ti = (tim: string, tim2: string) => {
        const [s, m] = tim.split(':').map(Number)
        const [s2, m2] = tim2.split(':').map(Number)
        const a1 = s * 3600 + m * 60;
        const a2 = s2 * 3600 + m2 * 60;
        if (a1 > a2) {
            return true;
        } else {
            return false;
        }
    }

    useEffect(() => {
        getData(changedate)
        sortFn()
    }, [])
    return (
        <div>
            <div className='d-flex mt-3'>
                <div className='' style={{width: '50%'}}>
                    <div className="card shadow" style={{width: '100%', height: '450px'}}>
                        <div className="card-body">
                            {/* <h5 className="t-title d-flex p-2 border rounded">
                                <div className='w-50 text-start pt-2'>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-ui-checks mx-2" viewBox="0 0 16 16">
                                        <path d="M7 2.5a.5.5 0 0 1 .5-.5h7a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-7a.5.5 0 0 1-.5-.5zM2 1a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2V3a2 2 0 0 0-2-2zm0 8a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2zm.854-3.646a.5.5 0 0 1-.708 0l-1-1a.5.5 0 1 1 .708-.708l.646.647 1.646-1.647a.5.5 0 1 1 .708.708zm0 8a.5.5 0 0 1-.708 0l-1-1a.5.5 0 0 1 .708-.708l.646.647 1.646-1.647a.5.5 0 0 1 .708.708zM7 10.5a.5.5 0 0 1 .5-.5h7a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-7a.5.5 0 0 1-.5-.5zm0-5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5m0 8a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5"/>
                                    </svg>
                                    Nazoratchilar: {admins}
                                </div>
                                <div className='w-50 text-end'>
                                    <span className='btn btn-primary p-1 px-3' onClick={() => setPageProps('admin')}>
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-eye mx-2" viewBox="0 0 16 16">
                                            <path d="M16 8s-3-5.5-8-5.5S0 8 0 8s3 5.5 8 5.5S16 8 16 8M1.173 8a13 13 0 0 1 1.66-2.043C4.12 4.668 5.88 3.5 8 3.5s3.879 1.168 5.168 2.457A13 13 0 0 1 14.828 8q-.086.13-.195.288c-.335.48-.83 1.12-1.465 1.755C11.879 11.332 10.119 12.5 8 12.5s-3.879-1.168-5.168-2.457A13 13 0 0 1 1.172 8z"/>
                                            <path d="M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M4.5 8a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0"/>
                                        </svg>
                                        Ko'rish
                                    </span>
                                </div>
                            </h5> */}
                            <h5 className="t-title d-flex p-2 border rounded">
                                <div className='w-50 text-start pt-2'>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-people-fill mx-2" viewBox="0 0 16 16">
                                        <path d="M7 14s-1 0-1-1 1-4 5-4 5 3 5 4-1 1-1 1zm4-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6m-5.784 6A2.24 2.24 0 0 1 5 13c0-1.355.68-2.75 1.936-3.72A6.3 6.3 0 0 0 5 9c-4 0-5 3-5 4s1 1 1 1zM4.5 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5"/>
                                    </svg>
                                    Xodimlar: {staffcount}
                                </div>
                                <div className='w-50 text-end'>
                                    <span className='btn btn-primary p-1 px-3' onClick={() => setPageProps('staff')}>
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-eye mx-2" viewBox="0 0 16 16">
                                            <path d="M16 8s-3-5.5-8-5.5S0 8 0 8s3 5.5 8 5.5S16 8 16 8M1.173 8a13 13 0 0 1 1.66-2.043C4.12 4.668 5.88 3.5 8 3.5s3.879 1.168 5.168 2.457A13 13 0 0 1 14.828 8q-.086.13-.195.288c-.335.48-.83 1.12-1.465 1.755C11.879 11.332 10.119 12.5 8 12.5s-3.879-1.168-5.168-2.457A13 13 0 0 1 1.172 8z"/>
                                            <path d="M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M4.5 8a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0"/>
                                        </svg>
                                        Ko'rish
                                    </span>
                                </div>
                            </h5>
                            <h5 className="t-title d-flex p-2 border rounded">
                                <div className='w-50 text-start pt-2'>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-stopwatch mx-2" viewBox="0 0 16 16">
                                        <path d="M8.5 5.6a.5.5 0 1 0-1 0v2.9h-3a.5.5 0 0 0 0 1H8a.5.5 0 0 0 .5-.5z"/>
                                        <path d="M6.5 1A.5.5 0 0 1 7 .5h2a.5.5 0 0 1 0 1v.57c1.36.196 2.594.78 3.584 1.64l.012-.013.354-.354-.354-.353a.5.5 0 0 1 .707-.708l1.414 1.415a.5.5 0 1 1-.707.707l-.353-.354-.354.354-.013.012A7 7 0 1 1 7 2.071V1.5a.5.5 0 0 1-.5-.5M8 3a6 6 0 1 0 .001 12A6 6 0 0 0 8 3"/>
                                    </svg>
                                    Vaqtni sozlash: {changes}
                                </div>
                                <div className='w-50 text-end'>
                                    <span className='btn btn-primary p-1 px-3' onClick={() => setPageProps('change')}>
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-eye mx-2" viewBox="0 0 16 16">
                                            <path d="M16 8s-3-5.5-8-5.5S0 8 0 8s3 5.5 8 5.5S16 8 16 8M1.173 8a13 13 0 0 1 1.66-2.043C4.12 4.668 5.88 3.5 8 3.5s3.879 1.168 5.168 2.457A13 13 0 0 1 14.828 8q-.086.13-.195.288c-.335.48-.83 1.12-1.465 1.755C11.879 11.332 10.119 12.5 8 12.5s-3.879-1.168-5.168-2.457A13 13 0 0 1 1.172 8z"/>
                                            <path d="M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M4.5 8a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0"/>
                                        </svg>
                                        Ko'rish
                                    </span>
                                </div>
                            </h5>
                            <h5 className="t-title d-flex p-2 border rounded">
                                <div className='w-50 text-start pt-2'>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-cpu mx-2" viewBox="0 0 16 16">
                                        <path d="M5 0a.5.5 0 0 1 .5.5V2h1V.5a.5.5 0 0 1 1 0V2h1V.5a.5.5 0 0 1 1 0V2h1V.5a.5.5 0 0 1 1 0V2A2.5 2.5 0 0 1 14 4.5h1.5a.5.5 0 0 1 0 1H14v1h1.5a.5.5 0 0 1 0 1H14v1h1.5a.5.5 0 0 1 0 1H14v1h1.5a.5.5 0 0 1 0 1H14a2.5 2.5 0 0 1-2.5 2.5v1.5a.5.5 0 0 1-1 0V14h-1v1.5a.5.5 0 0 1-1 0V14h-1v1.5a.5.5 0 0 1-1 0V14h-1v1.5a.5.5 0 0 1-1 0V14A2.5 2.5 0 0 1 2 11.5H.5a.5.5 0 0 1 0-1H2v-1H.5a.5.5 0 0 1 0-1H2v-1H.5a.5.5 0 0 1 0-1H2v-1H.5a.5.5 0 0 1 0-1H2A2.5 2.5 0 0 1 4.5 2V.5A.5.5 0 0 1 5 0m-.5 3A1.5 1.5 0 0 0 3 4.5v7A1.5 1.5 0 0 0 4.5 13h7a1.5 1.5 0 0 0 1.5-1.5v-7A1.5 1.5 0 0 0 11.5 3zM5 6.5A1.5 1.5 0 0 1 6.5 5h3A1.5 1.5 0 0 1 11 6.5v3A1.5 1.5 0 0 1 9.5 11h-3A1.5 1.5 0 0 1 5 9.5zM6.5 6a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 .5.5h3a.5.5 0 0 0 .5-.5v-3a.5.5 0 0 0-.5-.5z"/>
                                    </svg>
                                    Qurulmalar: {devices}
                                </div>
                                <div className='w-50 text-end'>
                                    <span className='btn btn-primary p-1 px-3' onClick={() => setPageProps('device')}>
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-eye mx-2" viewBox="0 0 16 16">
                                            <path d="M16 8s-3-5.5-8-5.5S0 8 0 8s3 5.5 8 5.5S16 8 16 8M1.173 8a13 13 0 0 1 1.66-2.043C4.12 4.668 5.88 3.5 8 3.5s3.879 1.168 5.168 2.457A13 13 0 0 1 14.828 8q-.086.13-.195.288c-.335.48-.83 1.12-1.465 1.755C11.879 11.332 10.119 12.5 8 12.5s-3.879-1.168-5.168-2.457A13 13 0 0 1 1.172 8z"/>
                                            <path d="M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M4.5 8a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0"/>
                                        </svg>
                                        Ko'rish
                                    </span>
                                </div>
                            </h5>
                            <h5 className="t-title d-flex p-2 border rounded">
                                <div className='w-50 text-start pt-2'>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-box-arrow-in-right mx-2" viewBox="0 0 16 16">
                                        <path fillRule="evenodd" d="M6 3.5a.5.5 0 0 1 .5-.5h8a.5.5 0 0 1 .5.5v9a.5.5 0 0 1-.5.5h-8a.5.5 0 0 1-.5-.5v-2a.5.5 0 0 0-1 0v2A1.5 1.5 0 0 0 6.5 14h8a1.5 1.5 0 0 0 1.5-1.5v-9A1.5 1.5 0 0 0 14.5 2h-8A1.5 1.5 0 0 0 5 3.5v2a.5.5 0 0 0 1 0z"/>
                                        <path fillRule="evenodd" d="M11.854 8.354a.5.5 0 0 0 0-.708l-3-3a.5.5 0 1 0-.708.708L10.293 7.5H1.5a.5.5 0 0 0 0 1h8.793l-2.147 2.146a.5.5 0 0 0 .708.708z"/>
                                    </svg>
                                    Kelganlar: {staffresult}
                                </div>
                                <div className='w-50 text-end'>
                                    <a href='#tables' className='btn btn-primary p-1 px-3'>
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-eye mx-2" viewBox="0 0 16 16">
                                            <path d="M16 8s-3-5.5-8-5.5S0 8 0 8s3 5.5 8 5.5S16 8 16 8M1.173 8a13 13 0 0 1 1.66-2.043C4.12 4.668 5.88 3.5 8 3.5s3.879 1.168 5.168 2.457A13 13 0 0 1 14.828 8q-.086.13-.195.288c-.335.48-.83 1.12-1.465 1.755C11.879 11.332 10.119 12.5 8 12.5s-3.879-1.168-5.168-2.457A13 13 0 0 1 1.172 8z"/>
                                            <path d="M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M4.5 8a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0"/>
                                        </svg>
                                        Ko'rish
                                    </a>
                                </div>
                            </h5>
                            <h5 className="t-title d-flex p-2 border rounded">
                                <div className='w-50 text-start pt-2'>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-slash-circle mx-2" viewBox="0 0 16 16">
                                        <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16"/>
                                        <path d="M11.354 4.646a.5.5 0 0 0-.708 0l-6 6a.5.5 0 0 0 .708.708l6-6a.5.5 0 0 0 0-.708"/>
                                    </svg>
                                    Kelmaganlar: {staffresult2}
                                </div>
                                <div className='w-50 text-end'>
                                    <span className='btn btn-danger p-1 px-3' onClick={() => setPageProps('nocame')}>
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-eye mx-2" viewBox="0 0 16 16">
                                            <path d="M16 8s-3-5.5-8-5.5S0 8 0 8s3 5.5 8 5.5S16 8 16 8M1.173 8a13 13 0 0 1 1.66-2.043C4.12 4.668 5.88 3.5 8 3.5s3.879 1.168 5.168 2.457A13 13 0 0 1 14.828 8q-.086.13-.195.288c-.335.48-.83 1.12-1.465 1.755C11.879 11.332 10.119 12.5 8 12.5s-3.879-1.168-5.168-2.457A13 13 0 0 1 1.172 8z"/>
                                            <path d="M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M4.5 8a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0"/>
                                        </svg>
                                        Ko'rish
                                    </span>
                                </div>
                            </h5>
                            <h5 className="t-title d-flex p-2 border rounded">
                                <div className='w-50 text-start pt-2'>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-arrow-down-left-square mx-2" viewBox="0 0 16 16">
                                        <path fillRule="evenodd" d="M15 2a1 1 0 0 0-1-1H2a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1zM0 2a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2zm10.096 3.146a.5.5 0 1 1 .707.708L6.707 9.95h2.768a.5.5 0 1 1 0 1H5.5a.5.5 0 0 1-.5-.5V6.475a.5.5 0 1 1 1 0v2.768z"/>
                                    </svg>
                                    Tartib buzganlar: {controls}
                                </div>
                                <div className='w-50 text-end'>
                                    <span className='btn btn-danger p-1 px-3' onClick={() => setPageProps('control')}>
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-eye mx-2" viewBox="0 0 16 16">
                                            <path d="M16 8s-3-5.5-8-5.5S0 8 0 8s3 5.5 8 5.5S16 8 16 8M1.173 8a13 13 0 0 1 1.66-2.043C4.12 4.668 5.88 3.5 8 3.5s3.879 1.168 5.168 2.457A13 13 0 0 1 14.828 8q-.086.13-.195.288c-.335.48-.83 1.12-1.465 1.755C11.879 11.332 10.119 12.5 8 12.5s-3.879-1.168-5.168-2.457A13 13 0 0 1 1.172 8z"/>
                                            <path d="M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M4.5 8a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0"/>
                                        </svg>
                                        Ko'rish
                                    </span>
                                </div>
                            </h5>
                        </div>
                    </div>
                </div>
                <div className='mx-2' style={{width: '50%'}}>
                    <div className="card shadow" style={{width: '100%'}}>
                        <div className="flex text-center justify-center">
                            <PieChart width={600} height={450}>
                                <Pie
                                    data={dataChart}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ name, value }) => `${name}: ${value}`}
                                    outerRadius={120}
                                    fill="#8884d8"
                                    dataKey="value"
                                >
                                    {dataChart.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </div>
                    </div>
                </div>
            </div>
            {/* <div className="card shadow mt-2" style={{ width: "100%", height: 500 }}>
                <ResponsiveContainer>
                    <BarChart
                        data={setvertical}
                        layout="vertical"
                        margin={{ top: 30, right: 40, left: 40, bottom: 30 }}
                    >
                    <CartesianGrid strokeDasharray="3 3" />
                    <YAxis dataKey="name" type="category" />
                    <XAxis type="number" />
                    <Tooltip />
                    <Bar dataKey="value" fill="#3b82f6" radius={[0, 8, 8, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div> */}
            <hr />
            <div>
                <div className='mt-3 mx-2 mb-2 d-flex'>
                    <input type="date" className='form-control'
                        style={{ width: '200px'}}
                        value={changedate}
                        onChange={(e) => changeDte(e.target.value)}
                    />
                    <span style={{width: '200px'}} className='mx-2'>
                        <select name="tech" id="tech" style={{width: '200px'}} value={changeId} onChange={(e) => {
                            setChangeFn(e.target.value)
                        }} className="form-select">
                            {getsmena.length > 0 && getsmena.map((item: any, index: number) => (
                                <option key={index} value={item.id}>{item.smen}</option>
                            ))}
                        </select>
                    </span>
                    <span className='mx-2 mt-2'>
                        Kechikish: <input
                        type="checkbox"
                        className="form-check-input mx-2"
                        id="rememberMe"
                        checked={rememberMe}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setRememberMeFn(e.target.checked)}
                    />
                    </span>
                    <span className='btn btn-success'
                        onClick={() => excel()}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-upload mx-2" viewBox="0 0 16 16">
                            <path d="M.5 9.9a.5.5 0 0 1 .5.5v2.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2.5a.5.5 0 0 1 1 0v2.5a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-2.5a.5.5 0 0 1 .5-.5"/>
                            <path d="M7.646 1.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1-.708.708L8.5 2.707V11.5a.5.5 0 0 1-1 0V2.707L5.354 4.854a.5.5 0 1 1-.708-.708z"/>
                        </svg>
                        Export excel
                    </span>
                    <span className='btn btn-primary mx-2'
                        onClick={() => setPageProps('allstaff')}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-eye mx-2" viewBox="0 0 16 16">
                            <path d="M16 8s-3-5.5-8-5.5S0 8 0 8s3 5.5 8 5.5S16 8 16 8M1.173 8a13 13 0 0 1 1.66-2.043C4.12 4.668 5.88 3.5 8 3.5s3.879 1.168 5.168 2.457A13 13 0 0 1 14.828 8q-.086.13-.195.288c-.335.48-.83 1.12-1.465 1.755C11.879 11.332 10.119 12.5 8 12.5s-3.879-1.168-5.168-2.457A13 13 0 0 1 1.172 8z"/>
                            <path d="M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M4.5 8a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0"/>
                        </svg>
                        Barchasini ko'rish
                    </span>
                </div>
                <table className="w-100 shadow rounded bg-white mt-2" id="tables">
                    <thead className='t-title border-bottom'>
                        <tr>
                            <th className="p-3">ID</th>
                            <th>Rasm</th>
                            <th>Ism</th>
                            <th>Familiya</th>
                            <th>Sharif</th>
                            <th>Kirish</th>
                            {/* <th>Chiqish</th> */}
                            <th>Sana</th>

                            {/* <th>Jami</th> */}
                            {/* <th>Smen</th> */}
                        </tr>
                    </thead>
                    <tbody>
                        {statistika.length > 0 &&
                            statistika.map((item: any, index: number) => (
                            <tr key={index} className='t-c c-p border-bottom'>
                                <td className='c-p p-3'>{item?.staffId}</td>
                                <td>
                                    <img
                                        src={item?.Staff?.rasm ? `${url_fn()}images/${item?.Staff?.rasm}` : 'default.jpg'}
                                        alt="Uploaded"
                                        style={{ width: "40px", height: "50px"}}
                                    />
                                </td>
                                <td>{item?.name}</td>
                                <td>{item?.lastname}</td>
                                <td>{item?.middlename}</td>
                                <td 
                                    style={ti(item?.time, item?.Change?.time2) ? 
                                    {
                                        // backgroundColor: "#ff0000",
                                        // textAlign: "center",
                                        color: "#ff0000",
                                    } : {
                                        // textAlign: "center"
                                    }}
                                >{item?.time}</td>
                                {/* <td>{item?.time2}</td> */}
                                <td>{format_data(item?.day)}</td>
                                {/* <td>{allTime2(item?.time, item?.time2, item?.Change?.smen)}</td>
                                <td>{item?.Staff?.Change?.smen}</td> */}
                            </tr>
                        ))}
                    </tbody>
                </table>
                <nav className='mt-2 tr-color' aria-label="...">
                    <ul className="pagination">
                    <li className="page-item c-p shadow" onClick={() => previousPageStudent()}><a className="page-link">Previous</a></li>
                    <li className="page-item c-p shadow">
                        <a className="page-link" aria-current="page">{getstat}</a>
                    </li>
                    <li className="page-item c-p shadow"><a className="page-link" onClick={() => nextPageStudent()}>Next</a></li>
                    </ul>
                </nav>
            </div>
        </div>
    )
}
