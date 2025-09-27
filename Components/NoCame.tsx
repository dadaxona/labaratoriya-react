'use client'

import { Api, helpFunctions } from '@/app/Api'
import React, { useEffect, useRef, useState } from 'react'
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
const todayData = new Date();
const today = todayData.toISOString().split('T')[0];
const [yyyy, mm, dd] = today.split('-')
import { toast } from 'react-toastify'
interface StaffData {
  "Ism": string,
  "Familiya": string,
  "Sharif": string,
  "Sana": string
}

export default function NoCame() {
  const [getdata, setData] = useState<any[]>([])
  const [superId, setsuperId] = useState<string>('')
  const [getpage, setpage] = useState<number>(1)
  const [getcount, setCount] = useState<number>(0)
  const [changeId, setChangeId] = useState<string>('')
  const [getdelid, setDelId] = useState<string>('')
  const [delrasm, setdelrasm] = useState<string>('')
  const openBtnRef2 = useRef<HTMLAnchorElement>(null)
  const excel = async () => {
    const arr: StaffData[] = [];
    const res = await Api.show('nocam/excelapi/', Number(superId))
    if (res && res.data.statusCode === 200 && res.data.items.length > 0) {
      res.data.items.map((item: any) => {
        arr.push({
          "Ism": item?.name,
          "Familiya": item?.lastname,
          "Sharif": item?.middlename,
          "Sana": item.date
        })
      })
      const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(arr);
      const workbook: XLSX.WorkBook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Kelmaganlar");
      const excelBuffer: ArrayBuffer = XLSX.write(workbook, {
        bookType: "xlsx",
        type: "array",
      });
      const file = new Blob([excelBuffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      saveAs(file, "Kelmaganlar.xlsx");
    }
  }
  
  const getData = async () => {
    const data = sessionStorage.getItem('id') || ''
    const changeIdc = sessionStorage.getItem('changeId') || ''
    const superId = helpFunctions.decrypted_sha256(data);
    const changeId = helpFunctions.decrypted_sha256(changeIdc);
    setsuperId(superId)
    setChangeId(changeId)
    const res = await Api.query_params('analiz/findAllStaffNocam/', Number(superId), `?page=${getpage}&limit=10&date=${today}&smen=${changeId}&paydate=${yyyy}-${mm}`)
    if (res && res.data.statusCode === 200) {
      setData(res.data.items || [])
      setCount(res.data.count || 0)
    }
  }

  const url_fn = () => {
    return helpFunctions.get_url()
  }
  
  const studentPageApi = async (item : any, p: number) => {
    const res = await Api.query_params('analiz/findAllStaffNocam/', item.id, `?page=${p}&limit=10&date=${today}&smen=${changeId}&paydate=${yyyy}-${mm}`)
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

  const delet = async (item: any) => {
    setDelId(item.id)
    setdelrasm(item.rasm)
    openBtnRef2.current?.click()
  }

  const sendDelete = async () => {
    const res = await Api.delete('nocame/delete/', getdelid)
    if (res && res.data.statusCode === 200) {
      getData()
      openBtnRef2.current?.click()
      setDelId('')
      topRight('ok')
    } else {topRight('no')}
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
    getData()
  }, [])

  return (
    <div>
      <h3 className='t-title mt-3'>Kelmaganlar: {getcount}</h3>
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
            className="card mb-2 shadow"
            style={{ width: "100%" }}
          >
            <div className='d-flex'>
               <div className="row g-0 align-items-center w-50">
                <div className="col-auto mx-1 p-2">
                  <img
                    src={
                      item.rasm
                        ? `${url_fn()}images/${item.rasm}`
                        : "default.jpg"
                    }
                    alt="Staff"
                    className="img-fluid rounded shadow"
                    style={{ width: "130px", height: "170px", objectFit: "cover" }}
                  />
                </div>
                <div className="col">
                  <div className="card-body py-2 px-3 t-title">
                    <p className="card-text mb-1">
                      <strong>ID:</strong> <strong>{item?.id}</strong>
                    </p>
                    <h5 className="card-title mb-2">
                      <strong>IFO:</strong> {item?.name} {item?.lastname} {item?.middlename}
                    </h5>
                    <p className="card-text mb-1">
                      <strong>Smen:</strong> <strong>{item?.Change.smen}</strong>
                    </p>
                    <p className="card-text mb-0 text-danger fw-bold">
                      <strong>Qolgan sana:</strong> {format_data(item?.date)}
                    </p>
                    <br />
                    <span className='c-p t-dec text-danger'onClick={() => delet(item)}>
                      <strong>Olib tashlash</strong>
                    </span>
                  </div>
                </div>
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
