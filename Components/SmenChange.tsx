'use client'

import { Api, helpFunctions } from '@/app/Api'
import React, { useEffect, useRef, useState } from 'react'
import { toast } from 'react-toastify';

export default function SmenChange() {
  const [getdata, setData] = useState<any[]>([])
  const [getdata2, setData2] = useState<any[]>([])

  const [id, setId] = useState<string>('')
  const [superId, setsuperId] = useState<string>('')

  const [changeId, setChangeId] = useState<string>('')
  const [getdate, setdate] = useState<string>('')
  const [gettime, settime] = useState<string>('')
  const [changeId2, setChangeId2] = useState<string>('')

  const [geterror, setError] = useState<string>('')
  const [geterror2, setError2] = useState<string>('')
  const [geterror3, setError3] = useState<string>('')
  const [geterror4, setError4] = useState<string>('')
  const [openBtnRef2, setopenBtnRef2] = useState<boolean>(false)

  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const openBtnRef = useRef<HTMLAnchorElement>(null)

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

  const getData2 = async () => {
    const data = sessionStorage.getItem('id') || ''
    const superId = helpFunctions.decrypted_sha256(data);
    setsuperId(superId)
    const res = await Api.show('diffrent/get/', Number(superId))
    if (res && res.data.statusCode === 200) {
      setData2(res.data.items)
    }
  }

  const eddite = (item: any) => {
    setError('')
    setError2('')
    setError3('')
    setError4('')
    setId(item.id)
    setChangeId(item.changeId)
    setdate(item.time)
    settime(item.time2)
    setChangeId2(item.changeId2)
  }

  const delet = async (item: any) => {
    setError('')
    setError2('')
    setError3('')
    setError4('')
    setId(item.id)
    setChangeId(item.changeId)
    setdate(item.time)
    settime(item.time2)
    setChangeId2(item.changeId2)
    setopenBtnRef2(true)
  }

  const sendDelete = async () => {
    const res = await Api.delete('diffrent/delete/', id)
    if (res && res.data.statusCode === 200) {
      getData2()
      clearFn()
      topRight('ok')
    } else {topRight('no')}
  }

  const clearFn = () => {
    setError('')
    setError2('')
    setError3('')
    setError4('')
    setId('')
    setChangeId('')
    setdate('')
    settime('')
    setChangeId2('')
    setopenBtnRef2(false)
  }

  const handleSubmit = async () => {
    if (!changeId) {
      setError('Tanlang!')
    }
    if (!changeId2) {
      setError4('Tanlang!')
    }
    if (changeId && changeId2) {
      const res = !id ? 
      await Api.post({ superId: Number(superId), changeId: Number(changeId), time: getdate, time2: gettime, changeId2: Number(changeId2) }, 'diffrent/create') : 
      await Api.put({ superId: Number(superId), changeId: Number(changeId), time: getdate, time2: gettime, changeId2: Number(changeId2) }, 'diffrent/update/', id)
      if (res && res.data.statusCode === 200) {
        getData2()
        closeBtnRef.current?.click()
        clearFn()
        topRight('ok')
      } else {topRight('no')}
    }
  }

  const findSmen = (id: string) => {
    const data = getdata.find(e => e.id === Number(id))
    return data ? data.smen : '';
  }

  useEffect(() => {
    getData()
    getData2();
  }, [])

  return (
    <div>
      <h3 className='mt-2 mb-2 t-title'>Smen almashish.</h3>
      <div className='d-flex'>
        <div className="mb-3 mx-1">
          <label htmlFor="tech" className="form-label t-title">Smena</label>
          <select name="tech" id="tech" value={changeId} onChange={(e) => {
            setError('')
            setChangeId(e.target.value)
          }} className="form-select">
            <option value="">Tanlang</option>
            {getdata.length > 0 && getdata.map((item: any, index: number) => (
              <option key={index} value={item.id}>{item.smen}</option>
            ))}
          </select>
          <p className='text-danger mx-2'>{geterror}</p>
        </div>
        <div className="mb-3 mx-1">
          <label htmlFor="time" className="form-label t-title">
            Kirish vaqtida 
          </label>
          <div className='d-flex'>
            <input
              type="time"
              className="form-control"
              id="time"
              value={getdate}
              onChange={(e) => {
                setdate(e.target.value)
              }}
            />
            <span 
              onClick={() => {
                setdate('')
              }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" className="bi bi-arrow-clockwise mx-2 mt-2" viewBox="0 0 16 16">
                <path fillRule="evenodd" d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 0 1 .908-.417A6 6 0 1 1 8 2z"/>
                <path d="M8 4.466V.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384L8.41 4.658A.25.25 0 0 1 8 4.466"/>
              </svg>
            </span>
          </div>
          <p className='text-danger mx-2'>{geterror2}</p>
        </div>
        <div className="mb-3 mx-1">
          <label htmlFor="time2" className="form-label t-title">
            Chiqish vaqtida
          </label>
          <div className='d-flex'>
            <input
              type="time"
              className="form-control"
              id="time2"
              value={gettime}
              onChange={(e) => {
                settime(e.target.value)
              }}
            />
            <span onClick={() => {
              settime('')
            }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" className="bi bi-arrow-clockwise mx-2 mt-2" viewBox="0 0 16 16">
                <path fillRule="evenodd" d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 0 1 .908-.417A6 6 0 1 1 8 2z"/>
                <path d="M8 4.466V.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384L8.41 4.658A.25.25 0 0 1 8 4.466"/>
              </svg>
            </span>
          </div>
         <p className='text-danger mx-2'>{geterror3}</p>
        </div>
        <div className="mb-3 mx-1">
          <label htmlFor="tech2" className="form-label t-title">Almashish</label>
          <select name="tech2" id="tech2" value={changeId2} onChange={(e) => {
            setError4('')
            setChangeId2(e.target.value)
          }} className="form-select">
            <option value="">Tanlang</option>
            {getdata.length > 0 && getdata.map((item: any, index: number) => (
              <option key={index} value={item.id}>{item.smen}</option>
            ))}
          </select>
          <p className='text-danger mx-2'>{geterror4}</p>
        </div>
        {
          openBtnRef2 ? 
          <div className="mb-3 mx-1">
            <label htmlFor="button" className="form-label t-title">
              O'chirish
            </label>
            <div className='d-flex'>
              <button className="form-control c-p t-c px-3 pt-1.5 pb-1 border border-primary rounded me-2" onClick={() => sendDelete()}>
                Ha
              </button>
              <button className="btn form-control c-p text-danger fw-bold px-3 pt-1.5 pb-1 border border-danger rounded me-2"
                onClick={() => {
                  clearFn()
                }}
              >
                Yo'q
              </button>
            </div>
            </div> : 
            <div className="mb-3 mx-1">
            <label htmlFor="button" className="form-label t-title">
              {id ? 'Yangilash' : 'Yaratish'}
            </label>
            <button type="submit" id="button" className="form-control c-p t-c px-3 pt-1.5 pb-1 border border-primary rounded bg-button" 
              onClick={() => handleSubmit()}
              >
              {id ? 'Yangilash' : 'Yaratish'}
            </button>
          </div>
        } 
      </div>
      <table className="w-100 shadow rounded bg-white mt-2">
        <thead className='t-title border-bottom'>
          <tr>
            <th className="p-3">Smena</th>
            <th>Kirish</th>
            <th>Chiqish</th>
            <th>Almashish</th>
            <th>Tahrirlash</th>
          </tr>
        </thead>
        <tbody>
          {getdata2.length > 0 &&
            getdata2.map((item: any, index: number) => (
              <tr key={index} className='t-c c-p border-bottom'>
                <td className='c-p p-3'>{findSmen(item?.changeId)}</td>
                <td>{item?.time}</td>
                <td>{item?.time2}</td>
                <td>{findSmen(item?.changeId2)}</td>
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
    </div>
  )
}
