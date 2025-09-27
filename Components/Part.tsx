'use client'

import { Api, helpFunctions } from '@/app/Api'
import React, { useEffect, useRef, useState } from 'react'
import { toast } from 'react-toastify';

export default function Part() {
  const [getdata, setData] = useState<any[]>([])

  const [id, setId] = useState<string>('')
  const [getdelid, setDelId] = useState<string>('')
  const [superId, setsuperId] = useState<string>('')
  const [part, setpart] = useState<string>('')
  const [getresult, setresult] = useState<string>('')

  const [geterror, setError] = useState<string>('')
  const [geterror2, setError2] = useState<string>('')

  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const openBtnRef = useRef<HTMLAnchorElement>(null)
  const openBtnRef2 = useRef<HTMLAnchorElement>(null)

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
    const res = await Api.show('part/get/', Number(superId))
    if (res && res.data.statusCode === 200) {
      setData(res.data.items)
    }
  }

  const eddite = (item: any) => {
    setError('')
    setError2('')
    setId(item.id)
    setpart(item.part)
    setresult(item.result)
    openBtnRef.current?.click()
  }

  const delet = async (item: any) => {
    setDelId(item.id)
    openBtnRef2.current?.click()
  }

  const sendDelete = async () => {
    const res = await Api.delete('part/delete/', getdelid)
    if (res && res.data.statusCode === 200) {
      getData()
      openBtnRef2.current?.click()
      setDelId('')
      topRight('ok')
    } else {topRight('no')}
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!part) {
      setError('Malumot kiriting!')
    }
    if (!getresult) {
      setError2('Malumot kiriting!')
    }
    if (part && getresult) {
      const res = !id ? 
      await Api.post({ superId: Number(superId), part, result: getresult }, 'part/create') : 
      await Api.put({ superId: Number(superId), part, result: getresult }, 'part/update/', id)
      if (res && res.data.statusCode === 200) {
        getData()
        closeBtnRef.current?.click()
        setId('')
        setpart('')
        setresult('')
        setError('')
        setError2('')
        topRight('ok')
      } else {topRight('no')}
    }
  }

  useEffect(() => {
    getData()
  }, [])

  return (
    <div>
      <h3 className='mt-3 t-title'>Jarimalar.</h3>
      <span className='c-p t-c px-3 pt-2 pb-2 border rounded shadow'
        onClick={() => {
          setId('')
          setDelId('')
          setpart('')
          setresult('')
          setError('')
          setError('')
          setError2('')
          openBtnRef.current?.click()
        }}
      >
       + Yaratish
      </span>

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
            <th className="p-3">Tartib buzulishi</th>
            <th>Jarima %</th>
            <th>Tahrirlash</th>
          </tr>
        </thead>
        <tbody>
          {getdata.length > 0 &&
            getdata.map((item: any, index: number) => (
              <tr key={index} className='t-c c-p border-bottom'>
                <td className='c-p p-3'>{item.part}</td>
                <td>{item.result} %</td>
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
              <label htmlFor="tartib" className="form-label t-title">
                Tartib buzulishi
              </label>
              <input
                type="number"
                className="form-control"
                id="tartib"
                placeholder="Tartib buzulishi oddiy raqam bilan ko'rsating"
                value={part}
                onChange={(e) => {
                  setError('')
                  setpart(e.target.value)
                }}
              />
            </div>
            <p className='text-danger'>{geterror}</p>
            <div className="mb-3">
              <label htmlFor="getresult" className="form-label t-title">
                Jarima foizi
              </label>
              <input
                type="number"
                className="form-control"
                id="getresult"
                placeholder="Jarima foizi oddiy raqam bilan ko'rsating"
                value={getresult}
                onChange={(e) => {
                  setError2('')
                  setresult(e.target.value)
                }}
              />
            </div>
            <p className='text-danger'>{geterror2}</p>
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
            <strong>Siz bu jarima turini o'chirmoqchimisiz</strong> ?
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
