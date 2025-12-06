import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { createUser, clearCreateUserState } from "../../store/Slice/authSlice";
import { Eye, EyeOff } from "lucide-react";

export default function AdminCreateUser() {
  const dispatch = useDispatch();
  const { createUserLoading, createUserError, createUserSuccess } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    username: "",
    full_name: "",
    password: "",
    role: "communication",
  });

  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(createUser(formData));
  };

  useEffect(() => {
    if (createUserSuccess || createUserError) {
      const timer = setTimeout(() => dispatch(clearCreateUserState()), 3000);
      return () => clearTimeout(timer);
    }
  }, [createUserSuccess, createUserError, dispatch]);

  return (
    <div className="p-10 ml-64 min-h-screen bg-gray-900 text-white">
      <h1 className="text-3xl font-bold text-purple-400 font-mono mb-8">
        Create New User
      </h1>

      <form
        onSubmit={handleSubmit}
        className="bg-black bg-opacity-50 border border-purple-500 rounded-xl p-8 max-w-xl"
      >
        <label className="font-mono text-purple-300">Username</label>
        <input
          type="text"
          name="username"
          value={formData.username}
          onChange={handleChange}
          required
          className="w-full p-3 rounded bg-gray-800 text-white mt-1 mb-4 border border-purple-600"
        />

        <label className="font-mono text-purple-300">Full Name</label>
        <input
          type="text"
          name="full_name"
          value={formData.full_name}
          onChange={handleChange}
          className="w-full p-3 rounded bg-gray-800 text-white mt-1 mb-4 border border-purple-600"
        />

        <label className="font-mono text-purple-300">Password</label>
        <div className="relative w-full mb-4">
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
            className="w-full p-3 rounded bg-gray-800 text-white border border-purple-600"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-purple-400"
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>

        <label className="font-mono text-purple-300">Role</label>
        <select
          name="role"
          value={formData.role}
          onChange={handleChange}
          className="w-full p-3 rounded bg-gray-800 text-white mt-1 mb-6 border border-purple-600"
        >
          <option value="communication">Communication</option>
          <option value="student">Student</option>
        </select>

        <button
          type="submit"
          disabled={createUserLoading}
          className="w-full bg-purple-600 hover:bg-purple-700 text-white p-3 rounded-lg font-mono transition"
        >
          {createUserLoading ? "Creating..." : "Create User"}
        </button>

        {createUserSuccess && (
          <p className="mt-4 text-green-400 font-mono">{createUserSuccess}</p>
        )}
        {createUserError && (
          <p className="mt-4 text-red-400 font-mono">{createUserError}</p>
        )}
      </form>
    </div>
  );
}
