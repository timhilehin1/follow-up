import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { toast, Toaster } from "sonner";
import { MdErrorOutline } from "react-icons/md";

const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const days = Array.from({ length: 31 }, (_, i) => i + 1);

const defaultFormState = {
  fullName: "",
  email: "",
  relationshipStatus: "",
  anniversaryMonth: "",
  anniversaryDay: "",
  emergencyContact: "",
};

export default function UpdateDetails() {
  const navigate = useNavigate();

  const [form, setForm] = useState(defaultFormState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const isMarried = form.relationshipStatus === "married";

  function isValidEmail(email: string) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function handleRelationshipChange(value: string) {
    setForm({
      ...form,
      relationshipStatus: value,
      // Clear anniversary if no longer married
      ...(value !== "married" && { anniversaryMonth: "", anniversaryDay: "" }),
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!form.fullName || !form.email) return;

    if (!isValidEmail(form.email)) {
      toast.error("Please enter a valid email address", {
        icon: <MdErrorOutline size={20} color="#FF3B30" />,
      });
      return;
    }

    if (isMarried && (!form.anniversaryMonth || !form.anniversaryDay)) return;

    const emergencyContact = form.emergencyContact.trim();

    if (!form.relationshipStatus && !emergencyContact) {
      toast.error("Please fill in at least one detail to update", {
        icon: <MdErrorOutline size={20} color="#FF3B30" />,
      });
      return;
    }

    setIsSubmitting(true);
    const normalizedEmail = form.email.toLowerCase().trim();

    try {
      // Saved through a database function so RLS doesn't block the public page.
      // Blank (null) values leave the existing data unchanged. When a status is
      // sent, the anniversary is saved if married and cleared otherwise.
      const { data: found, error: updateError } = await supabase.rpc(
        "update_member_details",
        {
          member_email: normalizedEmail,
          new_contact: emergencyContact || null,
          new_status: form.relationshipStatus || null,
          new_anniversary: isMarried
            ? `${form.anniversaryMonth}/${form.anniversaryDay}`
            : null,
        }
      );

      if (updateError) throw updateError;

      if (!found) {
        toast.error(
          "We couldn't find your email in our records. Please fill in the full registration form.",
          { icon: <MdErrorOutline size={20} color="#FF3B30" /> }
        );
        setTimeout(() => navigate("/new"), 3000);
        return;
      }

      setIsSubmitted(true);
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong. Please try again.", {
        icon: <MdErrorOutline size={20} color="#FF3B30" />,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isSubmitted) {
    return (
      <div className="max-w-2xl mx-auto p-6 bg-white h-screen rounded-lg shadow-lg">
        <div className="text-center py-10">
          <svg
            className="w-16 h-16 text-green-500 mx-auto mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M5 13l4 4L19 7"
            />
          </svg>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Thank you for updating your records!
          </h2>
          <p className="text-gray-600">
            Your details have been saved successfully. We appreciate you
            keeping your details up to date.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto pb-10">
      <Toaster position="top-right" />

      <div className="bg-blue-600 text-white p-6 rounded-t-lg border-b-8 border-blue-800">
        <h1 className="text-2xl font-bold">CHEMIST MAP — UPDATE YOUR DETAILS</h1>
        <p className="mt-2">
          Fill in your email and the details you'd like to update. If your
          email is already in our records, we'll update your details right
          away. Leave anything you don't want to change blank.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {/* Full Name */}
        <div className="bg-white p-6 rounded-lg shadow-sm mb-4">
          <label
            className="block font-medium text-gray-800 mb-2"
            htmlFor="fullName"
          >
            Full Name <span className="text-red-500">*</span>
          </label>
          <input
            id="fullName"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            required
            placeholder="Your answer"
            className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Email */}
        <div className="bg-white p-6 rounded-lg shadow-sm mb-4">
          <label
            className="block font-medium text-gray-800 mb-2"
            htmlFor="email"
          >
            Email <span className="text-red-500">*</span>
          </label>
          <input
            id="email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
            placeholder="johndoe@gmail.com"
            className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Relationship Status */}
        <div className="bg-white p-6 rounded-lg shadow-sm mb-4">
          <label className="block font-medium text-gray-800 mb-2">
            Relationship Status
          </label>
          <div className="flex flex-col gap-2">
            {[
              { value: "single", label: "Single" },
              { value: "dating", label: "Dating" },
              { value: "married", label: "Married" },
            ].map((option) => (
              <div key={option.value} className="flex items-center">
                <input
                  id={option.value}
                  type="radio"
                  name="relationshipStatus"
                  value={option.value}
                  checked={form.relationshipStatus === option.value}
                  onChange={(e) => handleRelationshipChange(e.target.value)}
                  className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                />
                <label htmlFor={option.value} className="ml-2 text-gray-700">
                  {option.label}
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Wedding Anniversary (married only) */}
        {isMarried && (
          <div className="bg-white p-6 rounded-lg shadow-sm mb-4">
            <label className="block font-medium text-gray-800 mb-2">
              Wedding Anniversary <span className="text-red-500">*</span>
              <span className="text-sm font-normal text-gray-500 ml-2">
                (Will be saved as MM/DD format)
              </span>
              <span className="block text-sm font-normal text-gray-500 mt-1">
                We'd love to celebrate with you
              </span>
            </label>
            <div className="flex gap-4">
              <div className="w-1/2">
                <select
                  id="anniversary-month"
                  value={form.anniversaryMonth}
                  onChange={(e) =>
                    setForm({ ...form, anniversaryMonth: e.target.value })
                  }
                  required
                  className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Month</option>
                  {months.map((m, i) => (
                    <option key={i} value={(i + 1).toString().padStart(2, "0")}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
              <div className="w-1/2">
                <select
                  id="anniversary-day"
                  value={form.anniversaryDay}
                  onChange={(e) =>
                    setForm({ ...form, anniversaryDay: e.target.value })
                  }
                  required
                  className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Day</option>
                  {days.map((d) => (
                    <option key={d} value={d.toString().padStart(2, "0")}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Emergency Contact */}
        <div className="bg-white p-6 rounded-lg shadow-sm mb-4">
          <label
            className="block font-medium text-gray-800 mb-2"
            htmlFor="emergencyContact"
          >
            Emergency Contact
            <span className="block text-sm font-normal text-gray-500 mt-1">
              A person we can reach if you are not available
            </span>
          </label>
          <input
            id="emergencyContact"
            type="tel"
            value={form.emergencyContact}
            onChange={(e) =>
              setForm({ ...form, emergencyContact: e.target.value })
            }
            placeholder="phone number"
            className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Submit */}
        <div className="bg-white p-6 rounded-lg shadow-sm mb-4 flex justify-between items-center">
          <button
            type="submit"
            disabled={isSubmitting}
            className={`px-6 py-2.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors ${
              isSubmitting ? "opacity-70 cursor-not-allowed" : ""
            }`}
          >
            {isSubmitting ? "Submitting..." : "Submit"}
          </button>
          <button
            type="reset"
            onClick={() => setForm(defaultFormState)}
            className="px-4 py-2 text-blue-600 hover:underline"
          >
            Clear form
          </button>
        </div>

        <div className="bg-gray-100 p-4 rounded-lg text-center text-sm text-gray-600">
          Never submit passwords through this form.
        </div>
      </form>
    </div>
  );
}
