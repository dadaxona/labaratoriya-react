'use client'

import { Api, authSession, helpFunctions, sessionApi } from '@/app/Api'
import React, { useEffect, useRef, useState } from 'react'
import { toast } from 'react-toastify';
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import SmenChange from './SmenChange';
interface StaffData {
    Ism: string,
    Familiya: string,
    Sharif: string,
    Smen: string,
    Ish: string,
    Tugash: string,
    Jami: string,
    Oylik: string,
}
export default function Staff() {
  const [getdata, setData] = useState<any[]>([])
  const [getdata2, setData2] = useState<any[]>([])
  const [getdata3, setData3] = useState<any[]>([])
  
  const [getdelid, setDelId] = useState<string>('')
  const [superId, setsuperId] = useState<string>('')
  const [staffId, setStaffId] = useState<string>('')
  
  const [id, setId] = useState<string>('')
  const [name, setname] = useState<string>('')
  const [changeId, setChangeId] = useState<string>('')
  const [lastname, setLastname] = useState<string>('')
  const [middlename, setMiddlename] = useState<string>('')
  const [namestaff, setnamestaff] = useState<string>('')
  const [money, setmoney] = useState<string>('')
  const [allstaff, allStaff] = useState<number>(0)
  const [allstaffstatus, allStaffStatus] = useState<number>(0)
  const [rasm, setrasm] = useState<any>('')
  const [search, setsearch] = useState<string>('')
  const [changeIdch, setChangeIdch] = useState<string>('')

  const [geterror2, setError2] = useState<string>('')
  const [geterror3, setError3] = useState<string>('')
  const [geterror4, setError4] = useState<string>('')
  const [geterror5, setError5] = useState<string>('')
  const [geterror6, setError6] = useState<string>('')
  const [geterror7, setError7] = useState<string>('')
  const [getpagestudent, setpagestudent] = useState<number>(1)
  const [getpag, setpag] = useState<number>(1)

  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const openBtnRef = useRef<HTMLAnchorElement>(null)
  const openBtnRef2 = useRef<HTMLAnchorElement>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const openmodal = useRef<HTMLAnchorElement>(null)
  const openBtnRefSmen = useRef<HTMLAnchorElement>(null)
  const [loading, setloading] = useState<boolean>(false)
  const [allcheck, allCheck] = useState<boolean>(false)

  const getData = async (search: string = '') => {
    const data = sessionStorage.getItem('id') || ''
    const superId = helpFunctions.decrypted_sha256(data);
    setsuperId(superId)
    const res = await Api.query_params('staff/get/', Number(superId), `?page=1&limit=10&search=${search}`)
    if (res && res.data.statusCode === 200) {
      allStaff(res.data.all)
      allStaffStatus(res.data.status)
      setData(res.data.items || [])
      res.data.all === res.data.status ? allCheck(true) : allCheck(false)
    }
    await getChange()
  }

  const format_fn = (n: number) => {
    return new Intl.NumberFormat("en-US").format(n)
  }

  const getChange = async () => {
    const data = sessionStorage.getItem('id') || ''
    const superId = helpFunctions.decrypted_sha256(data);
    const res = await Api.show('change/get/', Number(superId))
    if (res && res.data.statusCode === 200) {
      setData2(res.data.items || [])      
    }
  }

  const clearInfo = () => {
    setId('')
    setChangeId('')
    setname('')
    setLastname('')
    setMiddlename('')
    setmoney('')
    setrasm('')
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  const clearError = () => {
    setError2('')
    setError3('')
    setError4('')
    setError5('')
    setError6('')
    setError7('')
  }

  const eddite = (item: any) => {
    clearError()
    setId(item.id)
    setChangeId(item.changeId)
    setname(item.name)
    setLastname(item.lastname)
    setMiddlename(item.middlename)
    setmoney(item.money)
    openBtnRef.current?.click()
  }

  const delet = async (item: any) => {
    setDelId(item.id)
    openBtnRef2.current?.click()
  }

  const sendDelete = async () => {
    setloading(true)
    await chekkinDevice();
    const deviceAuth = helpFunctions.getItems('DeviceAuth')
    if (deviceAuth === "true") {
      const { deviceData } = authSession();
      const device = helpFunctions.getItems('deviceRespons');
      const deviceRespons = device ? JSON.parse(device) : []
      const respon = await sessionApi.capabilities({employeeNo: getdelid, deviceData, deviceRespons}, 'deleteUserDevice')
      if (respon.statusCode === 200) {
        const res = await Api.delete('staff/delete/', getdelid)
        if (res && res.data.statusCode === 200) {
          await getData()
          openBtnRef2.current?.click()
          setDelId('')
          topRight('ok')
          setloading(false)
        } else {
          topRight('no')
          setloading(false)
        }
      } else {
        topRight('no')
        setloading(false)
      }
    } else {
      toast.error('Qurulmaga ulanishda muammo bor?', {
        position: 'top-right',
      });
      setloading(false)
    }
  }

  const chekkinDevice = async () => {
    const { deviceData } = authSession();
    const device = helpFunctions.getItems('deviceRespons');
    const deviceRespons = device ? JSON.parse(device) : []
    if (deviceData && deviceRespons) {
      const result = await sessionApi.intervalFn({deviceData, deviceRespons}, 'intervalTime');
      if (result && result.statusCode === 200) {
        helpFunctions.storage('DeviceAuth', 'true')
      } else {
        helpFunctions.storage('DeviceAuth', 'false')
        setloading(false)
      }
    }
  }

  const updateDevice = async (employeeNo: string) => {
    const { deviceData } = authSession();
    const device = helpFunctions.getItems('deviceRespons');
    const deviceRespons = device ? JSON.parse(device) : []
    const respon = await sessionApi.capabilities({employeeNo, name: name, deviceData, deviceRespons}, 'updateUserDevice')
    if (respon && respon.statusCode === 200) {
      clearStaff()
      topRight('ok')
    } else {
      topRight('no')
      setloading(false)
    }
  }
  
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setloading(true)
    await chekkinDevice();
    if (!name) {setError4('Malumot kiriting!')}
    if (!lastname) {setError5('Malumot kiriting!')}
    if (!middlename) {setError6('Malumot kiriting!')}
    if (!changeId) {setError2('Malumot kiriting!')}
    // if (!money) {setError3('Malumot kiriting!')}
    const deviceAuth = helpFunctions.getItems('DeviceAuth')
    if (deviceAuth === "true") {
      if (id) {
        if (changeId && name && lastname && middlename && rasm) {
          const res = await Api.put({ superId: Number(superId), changeId: Number(changeId), name, lastname, middlename, status: 'false', qor: 'false' }, 'staff/update/', id)
          if (res && res.data.statusCode === 200) {
            return await uplodeImage(id, 'update')
          }
        } else {
          if (changeId && name && lastname && middlename) {
            const res = await Api.put({ superId: Number(superId), changeId: Number(changeId), name, lastname, middlename, status: 'false', qor: 'false' }, 'staff/update/', id)
            if (res && res.data.statusCode === 200) {
              return await updateDevice(String(id));
            }
          }
        }
      } else {
        if (changeId && name && lastname && middlename) {
          const res = await Api.post({ superId: Number(superId), changeId: Number(changeId), name, lastname, middlename, status: 'false', qor: 'false' }, 'staff/create')
          if (res && res.data.statusCode === 200) {
            return await uplodeImage(res.data.items.id, 'create')
          }
        }
      }
    } else {
      toast.error('Qurulmaga ulanishda muammo bor?', {
        position: 'top-right',
      });
      setloading(false)
    }
  }
  
  const uplodeImage = async (employeeNo: string, typ: string) => {
    const { deviceData } = authSession();
    const device = helpFunctions.getItems('deviceRespons');
    const deviceRespons = device ? JSON.parse(device) : []
    const formData = new FormData();
    formData.append("image", rasm);
    formData.append("employeeNo", employeeNo);
    formData.append("name", name);
    formData.append("deviceData", JSON.stringify(deviceData));
    formData.append("deviceRespons", JSON.stringify(deviceRespons));
    const res = await sessionApi.uplade(formData, typ === 'create' ? 'uplode_img' : 'update_img')
    if (res && res.data.statusCode === 200) {
      clearStaff()
      topRight('ok')
    } else {
      topRight('no')
      setloading(false)
    }
  }

  const clearStaff = () => {
    openBtnRef.current?.click()
    setloading(false)
    clearError()
    clearInfo()
    getData()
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

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError6('')
    const file = e.target.files?.[0];
    if (file) {
      setrasm(file);
    } else {
      console.log('Rasm tanlanmadi');
    }
  };
  
  const studentPageApi = async (item : any, p: number) => {
    const res = await Api.query_params('staff/get/', item.id, `?page=${p}&limit=10&search=${search}`)
    if (res && res.data.statusCode === 200) {
      setData(res.data.items || [])
    }
  }

  const previousPageStudent = async () => {
    if (getpagestudent > 1) {
      const newPage = getpagestudent - 1;
      setpagestudent(newPage);
      await studentPageApi({id: superId}, newPage);
    }
  };

  const nextPageStudent = async () => {
    const newPage = getpagestudent + 1;
    setpagestudent(newPage);
    await studentPageApi({id: superId}, newPage);
  };

  const url_fn = () => {
    return helpFunctions.get_url()
  }

  const secondsToTime = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const hh = String(hours).padStart(2, "0");
    const mm = String(minutes).padStart(2, "0");
    return `${hh}:${mm}`;
  }

  const openModals = async (data: any) => {
    setStaffId(data.id)
    const res = await Api.query_params('staff/findAll/', data.id, `?page=${getpag}&limit=10`)
    if (res && res.data.statusCode === 200) {
      setData3(res.data.items || [])
    }
    setnamestaff(`${data.name} ${data.lastname} ${data.middlename}`)
    openmodal.current?.click()
  }

  const studentPageApi2 = async (item : any, p: number) => {
    const res = await Api.query_params('staff/findAll/', item.id, `?page=${p}&limit=10`)
    if (res && res.data.statusCode === 200) {
      setData3(res.data.items || [])
    }
  }

  const previousPageStudent2 = async () => {
    if (getpag > 1) {
      const newPage = getpag - 1;
      setpag(newPage);
      await studentPageApi2({id: staffId}, newPage);
    }
  }

  const nextPageStudent2 = async () => {
    const newPage = getpag + 1;
    setpag(newPage);
    await studentPageApi2({id: staffId}, newPage);
  };

  const searchData = async (search: string) => {    
    setsearch(search)
    await getData(search)
  }
  const excel = async () => {
    const arr: StaffData[] = [];
    const res = await Api.show('staff/export/', Number(superId))
    if (res && res.data.statusCode === 200 && res.data.items.length > 0) {
      res.data.items.map((item: any) => {
        arr.push({
          "Ism": item?.name,
          "Familiya": item?.lastname,
          "Sharif": item?.middlename,
          "Smen": item?.Change.smen,
          "Ish": item?.Change.time,
          "Tugash": item?.Change.time2,
          "Jami": secondsToTime(Number(item?.Pay?.all || 0)),
          "Oylik": item?.money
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

  const pushTest = async (id: string) => {
    await Api.post({
      'AccessControllerEvent': {
        'AccessControllerEvent':{
          'employeeNoString': id
        } 
      }
    }, 'event')
  }

  const otmetkaAll = async () => {
    const res = await Api.put({status: allcheck ? 'false' : 'true'}, allcheck ? 'staff/otmenkaAllClear/' :'staff/otmenkaAll/' , Number(superId))
    if (res && res.data.statusCode === 200) {
      await getData(search)
      topRight('ok')
    } else {
      topRight('no')
    }
  }
  
  const otmetka = async (id: string) => {
    const res = await Api.put({status: 'true'}, 'staff/otmenka/', id)
    if (res && res.data.statusCode === 200) {
      await getData(search)
      topRight('ok')
    } else {
      topRight('no')
    }
  }

  const setChangeIdchFn = async (id: string) => {
    setChangeIdch(id)
    if (id) {
      const res = await Api.put({changeId: id}, 'staff/changeSmen/', Number(superId))
      if (res && res.data.statusCode === 200) {
        await getData(search)
        topRight('ok')
      } else {
        topRight('no')
      }
    }
  }


  const fullTimeFn = async (id: string) => {
    const res = await Api.put({qor: 'true'}, 'staff/fulTimeStaff/', id)
    if (res && res.data.statusCode === 200) {
      await getData(search)
      topRight('ok')
    } else {
      topRight('no')
    }
  }
  
  useEffect(() => {
    getData(search)
  }, [])

  return (
    <div>
      <h3 className='mt-3 t-title'>Xodimlar. {allstaff ? allstaff : null}</h3>
        <div className="p-0 m-0 d-flex">
          <div style={{width: '70%'}}>
            <span className='c-p t-c px-3 pt-2 pb-2 border rounded shadow'
              onClick={() => {
                clearInfo()
                clearError()
                openBtnRef.current?.click()
              }}
            >
            + Yaratish
            </span>
            <span className='c-p t-c px-3 mx-2 pt-2 pb-2 border rounded shadow'
              onClick={() => excel()}
            >
              Export excel
            </span>
            {/* <select name="chen" id="chen" value={changeIdch} onChange={(e) => {
              setChangeIdchFn(e.target.value)
              }} className='border rounded p-2' style={{ width: '180px'}}>
              <option value="">Tanlang</option>
              {getdata2.length > 0 && getdata2.map((item: any, index: number) => (
                <option key={index} value={item.id}>{item.smen}</option>
              ))}
            </select> */}
          </div>
          <div style={{width: '30%'}} className='text-end'>
            <input type="text" className='mx-2 border rounded p-2'
                style={{ width: '220px'}}
                placeholder='Izlash'
                value={search}
                onChange={(e) => searchData(e.target.value)}
              />
          </div>
        </div>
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
            {/* <th>
              <input
                type="checkbox"
                className="form-check-input mx-3 c-p"
                id="rememberMe"
                checked={allcheck}
                onChange={() => otmetkaAll()}
              />
              {allstaffstatus}
            </th> */}
            <th className="p-3">ID</th>
            <th>Rasm</th>
            <th>Ism</th>
            <th>Familiya</th>
            <th>Sharif</th>
            <th>Smen</th>
            {/* <th>Ish soat</th> */}
            {/* <th className='c-p t-dec'
              onClick={() => {
                openBtnRefSmen.current?.click()
              }}
            >
              Smen almashish
            </th> */}
            {/* <th>Oylik</th> */}
            <th>Tahrirlash</th>
          </tr>
        </thead>
        <tbody>
          {getdata.length > 0 &&
            getdata.map((item: any, index: number) => (
              <tr key={index} className='t-c c-p border-bottom'>
                {/* <td>
                  <input
                    type="checkbox"
                    className="form-check-input mx-3 c-p"
                    id="rememberMe"
                    checked={item.status === 'true' ? true : false}
                    onChange={() => otmetka(item.id)}
                  />
                </td> */}
                <td className='c-p p-3'
                  // onClick={() => pushTest(item.id)}
                >{item?.id}</td>
                <td>
                  <img
                    src={item.rasm ? `${url_fn()}images/${item.rasm}` : 'default.jpg'}
                    alt="Uploaded"
                    style={{ width: "40px", height: "50px"}}
                  />
                </td>
                <td>{item?.name}</td>
                <td>{item?.lastname}</td>
                <td>{item?.middlename}</td>
                <td>{item?.Change.smen}</td>
                {/* <td>{item.Pay ? secondsToTime(Number(item?.Pay.all || 0)) : '00:00'}</td>
                <td>
                  <div className="form-check form-switch">
                    <input className="form-check-input" type="checkbox" 
                      role="switch" id="switchCheckDefault" 
                      checked={item.qor === 'true' ? true : false}
                      onChange={() => fullTimeFn(item.id)}
                     />
                  </div>
                </td>
                <td>{format_fn(Number(item?.money || 0))}</td> */}
                <td>
                  {/* <span className='c-p t-c px-3 pt-2 pb-2 border border-primary rounded text-primary'
                    onClick={() => openModals(item)}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-list-stars" viewBox="0 0 16 16">
                      <path fillRule="evenodd" d="M5 11.5a.5.5 0 0 1 .5-.5h9a.5.5 0 0 1 0 1h-9a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h9a.5.5 0 0 1 0 1h-9a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h9a.5.5 0 0 1 0 1h-9a.5.5 0 0 1-.5-.5"/>
                      <path d="M2.242 2.194a.27.27 0 0 1 .516 0l.162.53c.035.115.14.194.258.194h.551c.259 0 .37.333.164.493l-.468.363a.28.28 0 0 0-.094.3l.173.569c.078.256-.213.462-.423.3l-.417-.324a.27.27 0 0 0-.328 0l-.417.323c-.21.163-.5-.043-.423-.299l.173-.57a.28.28 0 0 0-.094-.299l-.468-.363c-.206-.16-.095-.493.164-.493h.55a.27.27 0 0 0 .259-.194zm0 4a.27.27 0 0 1 .516 0l.162.53c.035.115.14.194.258.194h.551c.259 0 .37.333.164.493l-.468.363a.28.28 0 0 0-.094.3l.173.569c.078.255-.213.462-.423.3l-.417-.324a.27.27 0 0 0-.328 0l-.417.323c-.21.163-.5-.043-.423-.299l.173-.57a.28.28 0 0 0-.094-.299l-.468-.363c-.206-.16-.095-.493.164-.493h.55a.27.27 0 0 0 .259-.194zm0 4a.27.27 0 0 1 .516 0l.162.53c.035.115.14.194.258.194h.551c.259 0 .37.333.164.493l-.468.363a.28.28 0 0 0-.094.3l.173.569c.078.255-.213.462-.423.3l-.417-.324a.27.27 0 0 0-.328 0l-.417.323c-.21.163-.5-.043-.423-.299l.173-.57a.28.28 0 0 0-.094-.299l-.468-.363c-.206-.16-.095-.493.164-.493h.55a.27.27 0 0 0 .259-.194z"/>
                    </svg>
                  </span> */}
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
      <nav className='mt-2 tr-color' aria-label="...">
        <ul className="pagination">
          <li className="page-item c-p shadow" onClick={() => previousPageStudent()}><a className="page-link">Previous</a></li>
          <li className="page-item c-p shadow">
            <a className="page-link" aria-current="page">{getpagestudent}</a>
          </li>
          <li className="page-item c-p shadow"><a className="page-link" onClick={() => nextPageStudent()}>Next</a></li>
        </ul>
      </nav>
      <div
        className="offcanvas offcanvas-end"
        tabIndex={-1}
        id="offcanvasExample"
        aria-labelledby="offcanvasExampleLabel"
      >
        <div className="offcanvas-header">
          <h5 className="offcanvas-title t-title" id="offcanvasExampleLabel">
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
              <label htmlFor="name" className="form-label t-title">
                Ism
              </label>
              <input
                type="text"
                className="form-control"
                id="name"
                placeholder="Ism"
                value={name || ''}
                onChange={(e) => {
                  setError4('')
                  setname(e.target.value)}
                }
              />
              <p className='text-danger'>{geterror4}</p>
            </div>
            <div className="mb-3">
              <label htmlFor="lastname" className="form-label t-title">
                Familiya
              </label>
              <input
                type="text"
                className="form-control"
                id="lastname"
                placeholder="Familiya"
                value={lastname || ''}
                onChange={(e) => {
                  setError5('')
                  setLastname(e.target.value)}
                }
              />
              <p className='text-danger'>{geterror5}</p>
            </div>
            <div className="mb-3">
              <label htmlFor="middlename" className="form-label t-title">
                Sharif
              </label>
              <input
                type="text"
                className="form-control"
                id="middlename"
                placeholder="Sharif"
                value={middlename || ''}
                onChange={(e) => {
                  setError6('')
                  setMiddlename(e.target.value)}
                }
              />
              <p className='text-danger'>{geterror6}</p>
            </div>
            <div className="mb-3">
              <label htmlFor="tech" className="form-label t-title">Smen</label>
              <select name="tech" id="tech" value={changeId} onChange={(e) => {
                setError2('')
                setChangeId(e.target.value)
              }} className="form-select mb-3">
                <option value="">Tanlang</option>
                {getdata2.length > 0 && getdata2.map((item: any, index: number) => (
                  <option key={index} value={item.id}>{item.smen}</option>
                ))}
              </select>
              <p className='text-danger'>{geterror2}</p>
            </div>
            {/* <div className="mb-3">
              <label htmlFor="maosh" className="form-label t-title">
                Oylik maosh
              </label>
              <input
                type="number"
                className="form-control"
                id="maosh"
                placeholder="1 000 000"
                value={money || ''}
                onChange={(e) => {
                  setError3('')
                  setmoney(e.target.value)}
                }
              />
              <p className='text-danger'>{geterror3}</p>
            </div> */}
            <div className="mb-3">
              <label htmlFor="rasm" className="form-label t-title">
                Rasm
              </label>
              <input
                ref={inputRef}
                type="file"
                className="form-control"
                id="rasm"
                accept="image/*"
                onChange={handleImageChange}
              />
              <p className='text-danger'>{geterror7}</p>
            </div>
            <button type="submit" className="form-control c-p t-c px-3 pt-2 pb-2 border border-primary rounded bg-button">
              {loading ? 
                <>
                <span className="spinner-border spinner-border-sm t-title" aria-hidden="true"></span>
                <span role="status t-title mx-2">Loading...</span>
                </>
                 :
                id ? 'Yangilash' : 'Yaratish'
              }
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
            Siz bu xodimni o'chirmoqchimisiz?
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
              {loading ? 
                <>
                <span className="spinner-border spinner-border-sm t-title" aria-hidden="true"></span>
                <span role="status t-title mx-2">Loading...</span>
                </>
                 :
                'Ha'
              }
            </button>
        </div>
      </div>

      {/* <a
        ref={openmodal}
        data-bs-toggle="offcanvas"
        href="#offcanvasRight"
        role="button"
        aria-controls="offcanvasRight"  
      >
      </a>

      <div
        className="offcanvas offcanvas-end"
        style={{ width: '80%' }}
        tabIndex={-1}
        id="offcanvasRight"
        aria-labelledby="offcanvasRightLabel"
      >
        <div className="offcanvas-header">
          <div className='d-flex'>
            <span className='c-p t-c px-3 pt-2 pb-2 border rounded shadow'
              onClick={() => {
                openmodal.current?.click()
              }
            }>
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" className="bi bi-arrow-left mx-2" viewBox="0 0 16 16">
                <path fillRule="evenodd" d="M15 8a.5.5 0 0 0-.5-.5H2.707l3.147-3.146a.5.5 0 1 0-.708-.708l-4 4a.5.5 0 0 0 0 .708l4 4a.5.5 0 0 0 .708-.708L2.707 8.5H14.5A.5.5 0 0 0 15 8"/>
              </svg>
               Orqaga</span>
            <h4 className="offcanvas-title mx-2 t-title" id="offcanvasRightLabel">{namestaff}</h4>
          </div>
        </div>
        <div className="offcanvas-body">
          <table className="w-100 shadow rounded bg-white">
            <thead>
              <tr className='t-title border-bottom'>
                <th className="p-3">ID</th>
                <th>Sana</th>
                <th>Ish soat</th>
              </tr>
            </thead>
            <tbody>
              {getdata3.length > 0 &&
                getdata3.map((item: any, index: number) => (
                  <tr key={index}className='t-c c-p border-bottom'>
                    <td className='p-3'>{item.staffId}</td>
                    <td>{item.date}</td>
                    <td>{secondsToTime(Number(item.all || 0))}</td>
                  </tr>
                ))}
            </tbody>
          </table>
          <nav className='mt-2 tr-color' aria-label="...">
            <ul className="pagination">
              <li className="page-item c-p shadow" onClick={() => previousPageStudent2()}><a className="page-link">Previous</a></li>
              <li className="page-item c-p shadow">
                <a className="page-link" aria-current="page">{getpag}</a>
              </li>
              <li className="page-item c-p shadow"><a className="page-link" onClick={() => nextPageStudent2()}>Next</a></li>
            </ul>
          </nav>
        </div>
      </div> */}
{/* 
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
          <div className="px-3">
            <SmenChange />
          </div>
        </div> */}
    </div>
  )
}
