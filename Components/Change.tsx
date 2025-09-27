'use client'

import { Api, helpFunctions } from '@/app/Api'
import React, { useEffect, useRef, useState } from 'react'
import { toast } from 'react-toastify';
// import SmenChange from './SmenChange';

export default function Change() {
  const [getdata, setData] = useState<any[]>([])

  const [id, setId] = useState<string>('')
  const [getdelid, setDelId] = useState<string>('')
  const [superId, setsuperId] = useState<string>('')
  const [getdelchange, setDelchange] = useState<string>('')
  const [change, setchange] = useState<string>('')
  const [getdate, setdate] = useState<string>('')
  const [gettime, settime] = useState<string>('')

  const [geterror, setError] = useState<string>('')
  const [geterror2, setError2] = useState<string>('')
  const [geterror3, setError3] = useState<string>('')

  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const openBtnRef = useRef<HTMLAnchorElement>(null)
  const openBtnRef2 = useRef<HTMLAnchorElement>(null)
  const openBtnRefSmen = useRef<HTMLAnchorElement>(null)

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

  const getData = async () => {
    const data = sessionStorage.getItem('id') || ''
    const superId = helpFunctions.decrypted_sha256(data);
    setsuperId(superId)
    const res = await Api.show('change/get/', Number(superId))
    if (res && res.data.statusCode === 200) {
      setData(res.data.items)
    }
  }

  const eddite = (item: any) => {
    setError('')
    setError2('')
    setError3('')
    setId(item.id)
    setchange(item.smen)
    setdate(item.time)
    settime(item.time2)
    openBtnRef.current?.click()
  }

  const delet = async (item: any) => {
    setDelId(item.id)
    setDelchange(item.smen)
    openBtnRef2.current?.click()
  }

  const sendDelete = async () => {
    const res = await Api.delete('change/delete/', getdelid)
    if (res && res.data.statusCode === 200) {
      getData()
      openBtnRef2.current?.click()
      setDelId('')
      setDelchange('')
      topRight('ok')
    } else {topRight('no')}
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!change) {
      setError('Malumot kiriting!')
    }
    if (!getdate) {
      setError2('Malumot kiriting!')
    }
    if (!gettime) {
      setError3('Malumot kiriting!')
    }
    if (change && getdate && gettime) {
      const res = !id ? 
      await Api.post({ superId: Number(superId), smen: change, time: getdate, time2: gettime }, 'change/create') : 
      await Api.put({ superId: Number(superId), smen: change, time: getdate, time2: gettime }, 'change/update/', id)
      if (res && res.data.statusCode === 200) {
        getData()
        closeBtnRef.current?.click()
        setId('')
        setchange('')
        setdate('')
        settime('')
        setError('')
        setError2('')
        setError3('')
        topRight('ok')
      } else {topRight('no')}
    }
  }

  useEffect(() => {
    getData()
  }, [])

  return (
    <div>
      <h3 className='mt-3 t-title'>Smen.</h3>
      <span className='c-p t-c px-3 pt-2 pb-2 border rounded shadow'
        onClick={() => {
          setId('')
          setDelId('')
          setDelchange('')
          setchange('')
          setdate('')
          settime('')
          setError('')
          setError('')
          setError2('')
          setError3('')
          openBtnRef.current?.click()
        }}
      >
       + Yaratish
      </span>
      {/* <span className='c-p t-c px-3 pt-2 pb-2 border rounded shadow mx-2'
        onClick={() => {
          openBtnRefSmen.current?.click()
        }}
      >
      Smen almashish
      </span> */}
      <a
        ref={openBtnRef}
        data-bs-toggle="offcanvas"
        href="#offcanvasExample"
        role="button"
        aria-controls="offcanvasExample"
      >
      </a>

      <table className="w-100 shadow rounded bg-white mt-2">
        <thead className='t-title border-bottom'>
          <tr>
            <th className="p-3">Smena</th>
            <th>Kirish</th>
            <th>Tugash</th>
            <th>Tahrirlash</th>
          </tr>
        </thead>
        <tbody>
          {getdata.length > 0 &&
            getdata.map((item: any, index: number) => (
              <tr key={index} className='t-c c-p border-bottom'>
                <td className='c-p p-3'>{item.smen}</td>
                <td>{item.time}</td>
                <td>{item.time2}</td>
                <td>
                  <span className='c-p t-c px-3 pt-2 pb-2 border border-success rounded mx-2 text-success'
                    onClick={() => eddite(item)}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-pen" viewBox="0 0 16 16">
                      <path d="m13.498.795.149-.149a1.207 1.207 0 1 1 1.707 1.708l-.149.148a1.5 1.5 0 0 1-.059 2.059L4.854 14.854a.5.5 0 0 1-.233.131l-4 1a.5.5 0 0 1-.606-.606l1-4a.5.5 0 0 1 .131-.232l9.642-9.642a.5.5 0 0 0-.642.056L6.854 4.854a.5.5 0 1 1-.708-.708L9.44.854A1.5 1.5 0 0 1 11.5.796a1.5 1.5 0 0 1 1.998-.001m-.644.766a.5.5 0 0 0-.707 0L1.95 11.756l-.764 3.057 3.057-.764L14.44 3.854a.5.5 0 0 0 0-.708z"/>
                    </svg>
                  </span>
                  <span
                    className='c-p t-c px-3 pt-2 pb-2 border border-danger rounded text-danger'
                    onClick={() => delet(item)}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-trash" viewBox="0 0 16 16">
                      <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0z"/>
                      <path d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4zM2.5 3h11V2h-11z"/>
                    </svg>
                  </span>
                </td>
              </tr>
            ))}
        </tbody>
      </table>

      <div
        className="offcanvas offcanvas-end"
        tabIndex={-1}
        id="offcanvasExample"
        aria-labelledby="offcanvasExampleLabel"
      >
        <div className="offcanvas-header">
          <h5 className="offcanvas-title" id="offcanvasExampleLabel">
            Anketa
          </h5>
          <button
            ref={closeBtnRef}
            type="button"
            className="btn-close"
            data-bs-dismiss="offcanvas"
            aria-label="Close"
          ></button>
        </div>
        <div className="offcanvas-body">
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label htmlFor="tech" className="form-label t-title">Smen</label>
              <select name="tech" id="tech" value={change} onChange={(e) => {
                setError('')
                setchange(e.target.value)
              }} className="form-select mb-3">
                <option value="">--Tanlang--</option>
                <option value="Kun">Kun</option>
                <option value="Tun">Tun</option>
                <option value="To'liq">To'liq</option>
              </select>
            </div>
            <p className='text-danger'>{geterror}</p>
            <div className="mb-3">
              <label htmlFor="time" className="form-label t-title">
                Kirish vaqti
              </label>
              <input
                type="time"
                className="form-control"
                id="time"
                value={getdate}
                onChange={(e) => {
                  setError2('')
                  setdate(e.target.value)
                }}
              />
            </div>
            <p className='text-danger'>{geterror2}</p>
            <div className="mb-3">
              <label htmlFor="time2" className="form-label t-title">
                Tugash vaqti
              </label>
              <input
                type="time"
                className="form-control"
                id="time2"
                value={gettime}
                onChange={(e) => {
                  setError3('')
                  settime(e.target.value)
                }}
              />
            </div>
            <p className='text-danger'>{geterror3}</p>
            <button type="submit" className="form-control c-p t-c px-3 pt-2 pb-2 border border-primary rounded bg-button">
                {id ? 'Yangilash' : 'Yaratish'}
            </button>
          </form>
        </div>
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
        <div className="offcanvas-header">
          <h5 className="offcanvas-title t-title" id="offcanvasExampleLabel">
            O'chirish
          </h5>
        </div>
        <p className="text-center mt-5 t-title">
            <strong>{getdelchange}</strong> ?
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

    <a
      ref={openBtnRefSmen}
      data-bs-toggle="offcanvas"
      href="#offcanvasSmen"
      role="button"
      aria-controls="offcanvasSmen"
    >
    </a>
    <div
        className="offcanvas offcanvas-end"
        style={{ width: '90%' }}
        tabIndex={-1}
        id="offcanvasSmen"
        aria-labelledby="offcanvasExampleLabel"
      >
        <div className="offcanvas-header">
          <span className='c-p t-c px-3 pt-2 pb-2 border rounded shadow'
            onClick={() => {
              openBtnRefSmen.current?.click()
            }}
          >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" className="bi bi-arrow-left mx-2" viewBox="0 0 16 16">
            <path fillRule="evenodd" d="M15 8a.5.5 0 0 0-.5-.5H2.707l3.147-3.146a.5.5 0 1 0-.708-.708l-4 4a.5.5 0 0 0 0 .708l4 4a.5.5 0 0 0 .708-.708L2.707 8.5H14.5A.5.5 0 0 0 15 8"/>
          </svg>
          Orqaga
          </span>
        </div>
        <hr />
        {/* <div className="px-3">
          <SmenChange />
        </div> */}
      </div>
    </div>
  )
}
