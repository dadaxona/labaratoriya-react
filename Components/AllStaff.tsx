'use client'

import { Api, helpFunctions } from '@/app/Api'
import React, { useEffect, useRef, useState } from 'react'
import { toast } from 'react-toastify';
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
interface StaffData {
    Ism: string,
    Familiya: string,
    Sharif: string,
    Smen: string,
    Ish: string,
    Tugash: string,
    Kirish: string,
    Sana: string
    // Chiqish: string,
    // Jami: string,
    // Oylik: string,
}
export default function AllStaff() {
  const [statistika, setStatistikas] = useState<any>([])
  const [superId, setSuperId] = useState<number | string>('')
  const [getstat, setpagestudent] = useState<number>(1)
  const [changedate, setchangedate] = useState<string>('')
  const [changedate2, setchangedate2] = useState<string>('')
  const [changeId, setChangeId] = useState<string>('')
  const [searchs, setSearch] = useState<string>('')
  const [getsmena, setSmena] = useState<any>([])
  const [getpart, setPart] = useState<any>([])

  const storeg = () => {
    const data = sessionStorage.getItem('id') || ''
    return {id: data};
  }

  const getJarima = async (superId: number) => {
    const res = await Api.show('part/get/', superId)
    if (res && res.data.statusCode === 200) {
      setPart(res.data.items || [])
    }
  }

  const getDataSmen = async () => {
    const resultJson = storeg();
    const superId = helpFunctions.decrypted_sha256(resultJson.id);
    setSuperId(Number(superId))
    const res = await Api.show('change/get/', Number(superId))
    getJarima(Number(superId))
    if (res && res.data.statusCode === 200) {
      setSmena(res.data.items || [])
    }
  }

  const getData = async (item : any, p: number, searchs: string, date: string, date2: string, changeId: string) => {
    const res = await Api.query_params('analiz/getAll/', 
      item.id,
      `?page=${p}&limit=30&search=${searchs}&date=${date}&date2=${date2}&changeId=${changeId}`
    )
    if (res && res.data.statusCode === 200) {      
      setStatistikas(res.data.items || [])
    }
  }

  const url_fn = () => {
    return helpFunctions.get_url()
  }

  const previousPageStudent = async () => {
    if (getstat > 1) {
      const newPage = getstat - 1;
      setpagestudent(newPage);
      await getData({id: superId}, newPage, searchs, changedate, changedate2, changeId)
    }
  };

  const nextPageStudent = async () => {
    const newPage = getstat + 1;
    setpagestudent(newPage);
    await getData({id: superId}, newPage, searchs, changedate, changedate2, changeId)
  };
  const setChangeFn = async (changeId: string) => {
    setChangeId(changeId)
    await getData({id: superId}, getstat, searchs, changedate, changedate2, changeId)
  }
  const changeDte = async (date: string) => {
    setchangedate(date)
    await getData({id: superId}, getstat, searchs, date, changedate2, changeId)
  }
  
  const changeDte2 = async (date: string) => {
    setchangedate2(date)
    await getData({id: superId}, getstat, searchs, changedate, date, changeId)
  }

  const setSearchFn = async (data: string) => {
    setSearch(data)
    await getData({id: superId}, getstat, data, changedate, changedate2, changeId)
  }

  const allTime = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const hh = String(hours).padStart(2, "0");
    const mm = String(minutes).padStart(2, "0");
    return `${hh}:${mm}`;
  }

  const format_fn = (n: number) => {
    return new Intl.NumberFormat("en-US").format(n)
  }

  const excel = async () => {
    const arr: StaffData[] = [];
    const res = await Api.query_params('analiz/getAllExel/',
      Number(superId),`?search=${searchs}&date=${changedate}&date2=${changedate2}&changeId=${changeId}`
    )
    if (res && res.data.statusCode === 200 && res.data.items.length > 0) {
      res.data.items.map((item: any) => {
        arr.push({
          "Ism": item?.name,
          "Familiya": item?.lastname,
          "Sharif": item?.middlename,
          "Smen": item?.Change.smen,
          "Ish": item?.Change.time,
          "Tugash": item?.Change.time2,
          "Kirish": item?.time,
          "Sana": item?.day
          // "Chiqish": item?.time2,
          // "Jami": allTime(Number(item?.Staff?.Pay ? item?.Staff?.Pay.all : 0)),
          // "Oylik": format_fn(Number(item?.Staff.money)),
        })
      })
      const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(arr);
      const workbook: XLSX.WorkBook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Davomat");
      const excelBuffer: ArrayBuffer = XLSX.write(workbook, {
        bookType: "xlsx",
        type: "array",
      });
      const file = new Blob([excelBuffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      saveAs(file, "Davomat.xlsx");
    }
  }

  const jarimaSumma = (data: any, data2: number) => {
    if (data) {
      const part = Number(data.count) + Number(data.count2)
      const sum = getpart.find((e: any) => e.part === part)
      if (sum) {
        const summa = data2 / 100;
        const jami = sum.result * summa;
        const qolgan = data2 - jami
        return `${format_fn(jami)} 👉 ${qolgan}`
      } else {
        return 0;
      }
    } else {
      return 0;
    }
  }

  const jarima = (data: any) => {
    if (data) {
      return Number(data.count) + Number(data.count2)
    } else {
      return 0;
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

  const format_data = (date: string) => {
    if (date) {
      const [y, m, d] = date.split('-')
      return `${d}-${m}-${y}`;
    } else {
      return '00-00-0000';
    }
  }

  useEffect(() => {
    getDataSmen()
  }, [])

  return (
    <div>
      <h3 className='mt-3 t-title text-center'>To'liq davomat bo'limi</h3>
      <div className='mt-3 mx-2 mb-2 d-flex'>
        <input type="text" className='form-control mx-1'
          style={{ width: '200px'}}
          placeholder='Izlash'
          value={searchs}
          onChange={(e) => setSearchFn(e.target.value)}
        />
        <input type="date" className='form-control mx-1'
          style={{ width: '200px'}}
          value={changedate}
          onChange={(e) => changeDte(e.target.value)}
        />
        <input type="date" className='form-control mx-1'
          style={{ width: '200px'}}
          value={changedate2}
          onChange={(e) => changeDte2(e.target.value)}
        />
        <span style={{width: '200px'}} className='mx-1'>
          <select name="tech" id="tech" style={{width: '200px'}} value={changeId} onChange={(e) => {
            setChangeFn(e.target.value)
          }} className="form-select">
            <option value="">Tanlang</option>
            {getsmena.length > 0 && getsmena.map((item: any, index: number) => (
              <option key={index} value={item.id}>{item.smen}</option>
            ))}
          </select>
        </span>
        <span className='btn btn-warning mx-1'
          onClick={() => {
            setSearch('')
            setchangedate('')
            setchangedate2('')
            setChangeId('')
            setStatistikas([])
          }}
        >
        <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" fill="currentColor" className="bi bi-arrow-clockwise mx-2" viewBox="0 0 16 16">
          <path fillRule="evenodd" d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 0 1 .908-.417A6 6 0 1 1 8 2z"/>
          <path d="M8 4.466V.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384L8.41 4.658A.25.25 0 0 1 8 4.466"/>
        </svg>
          Tozalash
        </span>
        <span className='btn btn-success mx-1'
          onClick={() => excel()}
          >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-upload mx-2" viewBox="0 0 16 16">
            <path d="M.5 9.9a.5.5 0 0 1 .5.5v2.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2.5a.5.5 0 0 1 1 0v2.5a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-2.5a.5.5 0 0 1 .5-.5"/>
            <path d="M7.646 1.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1-.708.708L8.5 2.707V11.5a.5.5 0 0 1-1 0V2.707L5.354 4.854a.5.5 0 1 1-.708-.708z"/>
          </svg>
          Export excel
        </span>
      </div>
      <table className="w-100 shadow rounded bg-white mt-2" id="tables">
        <thead className='t-title border-bottom'>
          <tr>
            <th className="p-3">Rasm</th>
            <th>Ism</th>
            <th>Familiya</th>
            <th>Sharif</th>
            <th>Smen</th>
            <th>Kirish vaqti</th>
            <th>Chiqish vaqti</th>
            <th>Kirish</th>
            <th>Sana</th>
            {/* <th>Chiqish</th>
            <th>Oylik</th>
            <th>Jami soat</th>
            <th>Jarima</th>
            <th>Jarima summa</th> */}
          </tr>
        </thead>
          <tbody>
            {statistika.length > 0 &&
              statistika.map((item: any, index: number) => (
              <tr key={index} className='t-c c-p border-bottom'>
                <td className='p-2'>
                  <img
                    src={item?.Staff?.rasm ? `${url_fn()}images/${item?.Staff?.rasm}` : 'default.jpg'}
                    alt="Uploaded"
                    style={{ width: "40px", height: "50px"}}
                  />
                </td>
                <td>{item?.name}</td>
                <td>{item?.lastname}</td>
                <td>{item?.middlename}</td>
                <td>{item?.Change?.smen}</td>
                <td>{item?.Change?.time}</td>
                <td>{item?.Change?.time2}</td>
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
                <td>{format_data(item?.day)}</td>
                {/* <td>{item?.time2}</td>
                <td className='text-success'>{format_fn(Number(item?.Staff.money))}</td>
                <td className='text-success'>{item?.Staff?.Pay ? allTime(item?.Staff?.Pay.all) : '00:00'}</td>
                <td className='text-danger'>{jarima(item?.Staff?.Control)}</td>
                <td className='text-danger'>{jarimaSumma(item?.Staff?.Control, Number(item?.Staff.money))}</td> */}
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
  )
}
