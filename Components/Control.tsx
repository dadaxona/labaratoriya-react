'use client'

import { Api, helpFunctions } from '@/app/Api'
import React, { useEffect, useRef, useState } from 'react'
import { toast } from 'react-toastify'
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

interface StaffData {
  "Ism": string,
  "Familiya": string,
  "Sharif": string,
  "Kechikish": string,
  // "Erta ketish": string,
  // "Oylik maosh": string,
  // "Jami tartib buzarlik": string,
}

export default function Control() {
  const [getdata, setData] = useState<any[]>([])
  const [getdata2, setData2] = useState<any[]>([])
  const [superId, setsuperId] = useState<string>('')
  const [getpage, setpage] = useState<number>(1)
  const [getdelid, setDelId] = useState<string>('')
  const [delrasm, setdelrasm] = useState<string>('')
  const openBtnRef2 = useRef<HTMLAnchorElement>(null)
  const allTime = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const hh = String(hours).padStart(2, "0");
    const mm = String(minutes).padStart(2, "0");
    return `${hh}:${mm}`;
  }
  const excel = async () => {
    const arr: StaffData[] = [];
    const res = await Api.show('control/excelapi/', Number(superId))
    if (res && res.data.statusCode === 200 && res.data.items.length > 0) {
        res.data.items.map((item: any) => {
            arr.push({
              "Ism": item?.Staff.name,
              "Familiya": item?.Staff.lastname,
              "Sharif": item?.Staff.middlename,
              "Kechikish": item?.count,
              // "Erta ketish": item?.count2,
              // "Oylik maosh": item?.Staff.money,
              // "Jami tartib buzarlik": item?.count + item?.count2,
            })
        })
        const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(arr);
        const workbook: XLSX.WorkBook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Kechqolganlar");
        const excelBuffer: ArrayBuffer = XLSX.write(workbook, {
            bookType: "xlsx",
            type: "array",
        });
        const file = new Blob([excelBuffer], {
            type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        });
        saveAs(file, "Kechqolganlar.xlsx");
    }
  }

  const getData = async () => {
    const data = sessionStorage.getItem('id') || ''
    const superId = helpFunctions.decrypted_sha256(data);
    setsuperId(superId)
    const res = await Api.query_params('control/get/', Number(superId), `?page=${getpage}&limit=10`)
    if (res && res.data.statusCode === 200) {
      setData(res.data.items || [])      
    }
  }

  const getData2 = async () => {
    const data = sessionStorage.getItem('id') || ''
    const superId = helpFunctions.decrypted_sha256(data);
    setsuperId(superId)
    const res = await Api.show('part/get/', Number(superId))
    if (res && res.data.statusCode === 200) {
      setData2(res.data.items || [])
    }
  }

  const url_fn = () => {
    return helpFunctions.get_url()
  }

  const format_fn = (n: number) => {
    return new Intl.NumberFormat("en-US").format(n)
  }
  
  const studentPageApi = async (item : any, p: number) => {
    const res = await Api.query_params('control/get/', item.id, `?page=${p}&limit=10`)
    if (res && res.data.statusCode === 200) {
      setData(res.data.items || [])
    }
  }

  const previousPageStudent = async () => {
    if (getpage > 1) {
      const newPage = getpage - 1;
      setpage(newPage);
      await studentPageApi({id: superId}, newPage);
    }
  };

  const nextPageStudent = async () => {
    const newPage = getpage + 1;
    setpage(newPage);
    await studentPageApi({id: superId}, newPage);
  };

  const find_fn = (count: any, count2: any) => {
    const n = count + count2;
    const r = getdata2.find(e => e.part === n)
    if (r && r.result) {
      return 'Jarima foizi: ' + r.result + ' %';
    } else {
      return "Bu xodimning jarima foizi aniqlanmadi";
    }
  }

  const cut_fn = (count: any, count2: any, money: any) => {
    const n = count + count2;
    const r = getdata2.find(e => e.part === n)
    if (r && r.result) {
      const a = Number(money) / 100;
      const b = Number(r.result) * a;
      return "Jarima summasi: " + format_fn(b) + " so'm";
    } else {
      return 0;
    }
  }

  const all_fn = (count: any, count2: any, money: any) => {
    const n = count + count2;
    const r = getdata2.find(e => e.part === n)
    if (r && r.result) {
      const a = Number(money) / 100;
      const b = Number(r.result) * a;
      const c = Number(money) - b;
      return "To'lash kerak: " + format_fn(c) + " so'm";
    } else {
      return 0;
    }
  }

  const delet = async (item: any) => {
    setDelId(item.id)
    setdelrasm(item.Staff.rasm)
    openBtnRef2.current?.click()
  }
  
  const topRight = (status: string) => {
    if (status === 'ok') {
      toast.success('Muvaffaqiyatli bajarildi.', {
        position: 'top-center',
      });
    } else {
      toast.error('Muvaffaqiyatsiz yakunlandi.', {
        position: 'top-center',
      });
    }
  };

  const sendDelete = async () => {
    const res = await Api.delete('control/delete/', getdelid)
    if (res && res.data.statusCode === 200) {
      getData()
      openBtnRef2.current?.click()
      setDelId('')
      topRight('ok')
    } else {topRight('no')}
  }

  useEffect(() => {
    getData()
    getData2()
  }, [])

  return (
    <div>
      <h3 className='t-title mt-3'>Kech qolganlar.</h3>
      <div className='text-end mt-2 mb-2'>
        <span className='btn btn-success'
            onClick={() => excel()}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-upload mx-2" viewBox="0 0 16 16">
              <path d="M.5 9.9a.5.5 0 0 1 .5.5v2.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2.5a.5.5 0 0 1 1 0v2.5a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-2.5a.5.5 0 0 1 .5-.5"/>
              <path d="M7.646 1.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1-.708.708L8.5 2.707V11.5a.5.5 0 0 1-1 0V2.707L5.354 4.854a.5.5 0 1 1-.708-.708z"/>
          </svg>
          Export excel
        </span>
      </div>
      <div className="w-100">
        {getdata.length > 0 && getdata.map((item: any, index: number) => (
          <div
            key={index}
            className="card mb-2 shadow-sm"
            style={{ width: "100%" }}
          >
            <div className='d-flex'>
               <div className="row g-0 align-items-center w-50">
                <div className="col-auto mx-1 p-2">
                  <img
                    src={
                      item.Staff.rasm
                        ? `${url_fn()}images/${item.Staff.rasm}`
                        : "default.jpg"
                    }
                    alt="Staff"
                    className="img-fluid rounded shadow"
                    style={{ width: "100px", height: "150px", objectFit: "cover" }}
                  />
                </div>
                <div className="col">
                  <div className="card-body py-2 px-3 t-title">
                    <h5 className="card-title mb-2">
                      <strong>IFO:</strong> {item?.Staff.name} {item?.Staff.lastname} {item?.Staff.middlename}
                    </h5>
                    <p className="card-text mb-1">
                      <strong>ID:</strong> <strong>{item?.Staff.id}</strong>
                    </p>
                    <p className="card-text mb-1">
                      <strong>Kechikish:</strong> <strong>{item?.count}</strong>
                    </p>
                    {/* <p className="card-text mb-1">
                      <strong>Erta ketish:</strong> <strong>{item?.count2}</strong>
                    </p>
                    <p className="card-text mb-0 text-success fw-bold">
                      <strong>Oylik maosh:</strong> {format_fn(item?.Staff.money)}
                    </p> */}
                  </div>
                </div>
              </div>
              <div className='w-50 text-end mx-2 t-title-red mx-3 pt-2'>
                {/* <span>Jami tartib buzarlik: {item?.count + item?.count2} marta</span> */}
                <br />
                <br />
                <br />
                {/* <span>{find_fn(item?.count, item?.count2)}</span>
                <br />
                <span>{cut_fn(item?.count, item?.count2, item?.Staff.money)}</span>
                <br />
                <span>{all_fn(item?.count, item?.count2, item?.Staff.money)}</span> */}
                <br />
                <br />
                <span className='c-p t-dec'onClick={() => delet(item)}>
                  Olib tashlash
                </span>
              </div>
            </div>
          </div>
        ))}
        <nav className='mt-2 tr-color' aria-label="...">
          <ul className="pagination">
            <li className="page-item c-p shadow" onClick={() => previousPageStudent()}><a className="page-link">Previous</a></li>
            <li className="page-item c-p shadow">
              <a className="page-link" aria-current="page">{getpage}</a>
            </li>
            <li className="page-item c-p shadow"><a className="page-link" onClick={() => nextPageStudent()}>Next</a></li>
          </ul>
        </nav>
      </div>
      <a
        ref={openBtnRef2}
        data-bs-toggle="offcanvas"
        href="#offcanvasExample1"
        role="button"
        aria-controls="offcanvasExample1"
      >
      </a>
      <div
        className="offcanvas offcanvas-end"
        tabIndex={-1}
        id="offcanvasExample1"
        aria-labelledby="offcanvasExampleLabel"
      >
        <div className='text-center p-2 mt-2'>
            <img
              src={
                  delrasm
                  ? `${url_fn()}images/${delrasm}`
                  : "default.jpg"
              }
              alt="Staff"
              className="img-fluid rounded shadow"
              style={{ width: "130px", height: "170px", objectFit: "cover" }}
            />
        </div>
        <p className="text-center mt-5 t-title">
            <strong>Siz bu xodimni ro'yxatdan <br /> olib tashlamoqchimisi ?</strong>
        </p>
        <hr />
        <div className="offcanvas-body d-flex justify-content-center align-items-center">
           <a
            className="btn form-control c-p text-danger fw-bold px-3 pt-2 pb-2 border border-danger rounded me-2"
            type="button"
            data-bs-dismiss="offcanvas"
            aria-label="Close"
            href="#offcanvasExample1"
          >Yo'q</a>
          <button className="form-control c-p t-c px-3 pt-2 pb-2 border border-primary rounded me-2" onClick={() => sendDelete()}>
              Ha
          </button>
        </div>
      </div>
    </div>
  )
}
