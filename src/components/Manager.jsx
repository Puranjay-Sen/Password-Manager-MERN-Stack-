import React, { useState, useRef, useEffect } from 'react'
import { ToastContainer, toast, Bounce } from 'react-toastify'
import { v4 as uuidv4 } from 'uuid'
import 'react-toastify/dist/ReactToastify.css'

const Manager = () => {
  const [form, setform] = useState({ site: "", username: "", password: "" })
  const [passwordarray, setpasswordarray] = useState([])
  const [showpassword, setshowpassword] = useState(false)

  const getPasswords = async () => {
    let req = await fetch("http://localhost:3000/")
    let passwords = await req.json()
    setpasswordarray(passwords)
  }

  useEffect(() => {
    getPasswords()
  }, [])

  const toggleshowpassword = () => setshowpassword(prev => !prev)

  const savePassword = async () => {
    if (form.site.length > 3 && form.username.length > 3 && form.password.length > 3) {
      const newPassword = { ...form, id: uuidv4() }

      // Update frontend state
      setpasswordarray([...passwordarray, newPassword])

      // Save to backend
      await fetch("http://localhost:3000/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newPassword)
      })

      setform({ site: "", username: "", password: "" })

      toast('Password saved!', { position: "top-right", autoClose: 3000, theme: "dark" })
    } else {
      toast('Error: Password not saved!', { position: "top-right", autoClose: 3000, theme: "dark" })
    }
  }

  const deletePassword = async (id, showToast=true) => {
    console.log("Deleting password with id ", id)
    setpasswordarray(passwordarray.filter(item => item.id !== id))

    await fetch("http://localhost:3000/", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id })
    })
    if(showToast){
      toast('Password Deleted!', { position: "top-right", autoClose: 3000, theme: "dark" })
    }
  }

  const editPassword = (id) => {
    const editItem = passwordarray.find(i => i.id === id)
    if (editItem) {
      setform(editItem)
      deletePassword(editItem, false)
    }
  }

  const handlechange = (e) => setform({ ...form, [e.target.name]: e.target.value })

  const copy = (text) => {
    navigator.clipboard.writeText(text)
    toast('Copied to clipboard!', { position: "bottom-right", autoClose: 2000, theme: "dark", transition: Bounce })
  }

  return (
    <div className=" select-none min-h-screen bg-slate-900 text-slate-200 font-mono p-4 sm:p-6 lg:p-10">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_1px_1px,rgba(56,189,248,0.08)_1px,transparent_0)] [background-size:28px_28px]" />

      <ToastContainer />

      <h1 className=" text-2xl sm:text-3xl lg:text-4xl text-center font-bold mb-6 sm:mb-8 tracking-wider text-cyan-400">
        🔐 Password Manager
      </h1>

      <div className="max-w-4xl mx-auto border border-cyan-700/40 rounded-xl shadow-lg p-4 sm:p-6 lg:p-10 bg-slate-800/40 backdrop-blur">
        <p className="mb-4 text-sm sm:text-base lg:text-lg text-indigo-300">
          Securely store and manage your passwords
        </p>

        {/* Form */}
        <div className="flex flex-col gap-3">
          <input
            type="text"
            onChange={handlechange}
            value={form.site || ""}
            name="site"
            placeholder="Enter Website URL..."
            className="w-full p-2 sm:p-3 rounded bg-slate-950 border border-cyan-700/40"
          />

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              onChange={handlechange}
              value={form.username || ""}
              name="username"
              placeholder="Enter Username"
              className="flex-1 p-2 sm:p-3 rounded bg-slate-950 border border-cyan-700/40"
            />

            <input
              type={showpassword ? "text" : "password"}
              onChange={handlechange}
              value={form.password || ""}
              name="password"
              placeholder="Enter Password"
              className="flex-1 p-2 sm:p-3 rounded bg-slate-950 border border-cyan-700/40"
            />

            <button
              type="button"
              onClick={toggleshowpassword}
              className="px-3 py-2 sm:px-4 sm:py-2 rounded bg-indigo-600 text-white font-semibold"
            >
              {showpassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        <button
          disabled={form.password?.length < 3 || form.site?.length < 3 || form.username?.length < 3}
          onClick={savePassword}
          className="mt-4 w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-2 sm:py-3 rounded-lg"
        >
          Add Password
        </button>

        {/* Password List */}
        <div className="passwords mt-8 overflow-x-auto">
          <h2 className="text-lg sm:text-xl mb-3 text-cyan-300">Your Passwords</h2>
          <table className="w-full border-collapse text-sm sm:text-base">
            <thead>
              <tr className="text-cyan-400 border-b border-cyan-700/40">
                <th className="p-2 text-left">Website URL</th>
                <th className="p-2 text-left">Username</th>
                <th className="p-2 text-left">Password</th>
                <th className="p-2 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {passwordarray.map((item) => (
                <tr key={item.id} className="border-b border-slate-700 hover:bg-slate-800/40">
                  <td className="p-2 break-all">{item.site}</td>
                  <td className="p-2 break-all">{item.username}</td>
                  <td className="p-2 break-all">
                    {showpassword ? item.password : "*".repeat(item.password.length)}
                  </td>
                  <td className="p-2 flex gap-2 flex-wrap">
                    <button onClick={() => editPassword(item.id)} className="text-xs px-2 py-1 rounded bg-cyan-600 text-white">
                      Edit
                    </button>
                    <button onClick={() => deletePassword(item.id)} className="text-xs px-2 py-1 rounded bg-red-600 text-white">
                      Delete
                    </button>
                    <button onClick={() => copy(item.password)} className="text-xs px-2 py-1 rounded bg-indigo-600 text-white">
                      Copy
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default Manager
