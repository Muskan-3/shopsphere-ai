import {useState} from "react";

import {useNavigate, Link} from "react-router-dom";

import api from "../api/axios";

export default function Login(){
    const [form, setForm] = useState({
        email:"",
        password:""
    })
    const [msg, setMsg] = useState("");
    const navigate = useNavigate();

    const handleChange=(e)=>{
        setForm({
            ...form,
            [e.target.name]:e.target.value
        });
    }

    const handleSubmit = async(e)=>{
        e.preventDefault();
        try{
            const res= await api.post("/auth/login", form);
            // save token and user id (the cart and navbar read userId)
            localStorage.setItem("token", res.data.token);
            localStorage.setItem("userId", res.data.user.id);

            setMsg("Login Successfully");
            // redirect to Home page after 1 sec
            setTimeout(()=>{
                navigate("/");
            }, 1000);
        }
        catch(err){
            setMsg(err.response?.data?.message || "An error occurred");  
        }
    }
    return(
        <div className="flex items-center justify-center min-h-[80vh] px-4">
            <div className="bg-white border border-gray-200 p-8 rounded-lg shadow-sm w-full max-w-sm">
                <h2 className="text-2xl font-bold mb-1 text-center">Welcome back</h2>
                <p className="text-gray-500 text-center mb-6">Login to your account</p>

                {msg && (
                    <div className={`mb-4 text-center text-sm font-medium ${
                        msg === "Login Successfully" ? "text-green-600" : "text-red-600"
                    }`}>
                        {msg}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                 <input
                 name='email'
                 type= "email"
                 placeholder="Enter email"
                 value = {form.email}
                 onChange = {handleChange}
                 className="w-full px-3 py-2 border border-gray-300 rounded-md outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                 required
                 />
                 <input
                 name='password'
                 type= "password"
                 placeholder="Enter password"
                 value = {form.password}
                 onChange = {handleChange}
                 className="w-full px-3 py-2 border border-gray-300 rounded-md outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                 required
                 />
                 <button
                 type ="submit"
                 className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700"
                 >Login</button>

                </form>

                <p className="text-sm text-gray-500 text-center mt-5">
                    New here?{" "}
                    <Link to="/signup" className="text-blue-600 hover:underline">
                        Create an account
                    </Link>
                </p>
            </div>
        </div>

    )
}