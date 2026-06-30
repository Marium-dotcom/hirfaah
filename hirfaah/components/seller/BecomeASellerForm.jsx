import {
  FiCreditCard,
  FiHome,
  FiLock,
  FiMail,
  FiMapPin,
  FiPhone,
  FiUpload,
  FiUser,
} from "react-icons/fi";

const inputClass =
  "w-full border border-border px-3 py-3 text-sm text-text outline-none focus:border-primary";

const labelClass = "mb-2 block text-sm font-medium text-text";

const sectionTitleClass = "text-lg font-semibold text-text";

export default function BecomeASellerForm() {
  return (
    <div className="mx-auto w-full max-w-3xl border border-border bg-white p-6 sm:p-10">
      <div className="mb-8 text-center">
        <span className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">
          Seller Application
        </span>
        <h1 className="mt-3 text-3xl font-semibold text-text">
          Apply to sell on Hirfaah
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted">
          Tell us about yourself and your craft. Our team reviews every application
          to make sure Hirfaah stays a marketplace of authentic, handmade work from
          Egypt.
        </p>
      </div>

      <form className="space-y-10">
        <fieldset className="space-y-5">
          <legend className={sectionTitleClass}>Personal information</legend>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="fullName" className={labelClass}>
                Full name
              </label>
              <div className="flex items-center border border-border px-3 focus-within:border-primary">
                <FiUser className="mr-2 text-muted" size={18} />
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  placeholder="Enter your full name"
                  required
                  className="w-full py-3 text-sm text-text outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="phone" className={labelClass}>
                Phone number
              </label>
              <div className="flex items-center border border-border px-3 focus-within:border-primary">
                <FiPhone className="mr-2 text-muted" size={18} />
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  placeholder="e.g. 01012345678"
                  required
                  className="w-full py-3 text-sm text-text outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="email" className={labelClass}>
                Email
              </label>
              <div className="flex items-center border border-border px-3 focus-within:border-primary">
                <FiMail className="mr-2 text-muted" size={18} />
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="Enter your email"
                  required
                  className="w-full py-3 text-sm text-text outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className={labelClass}>
                Password
              </label>
              <div className="flex items-center border border-border px-3 focus-within:border-primary">
                <FiLock className="mr-2 text-muted" size={18} />
                <input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="Create a password"
                  required
                  minLength={6}
                  className="w-full py-3 text-sm text-text outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="nationalId" className={labelClass}>
                National ID number
              </label>
              <div className="flex items-center border border-border px-3 focus-within:border-primary">
                <FiCreditCard className="mr-2 text-muted" size={18} />
                <input
                  id="nationalId"
                  name="nationalId"
                  type="text"
                  placeholder="14-digit national ID"
                  required
                  className="w-full py-3 text-sm text-text outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="city" className={labelClass}>
                City / Governorate
              </label>
              <div className="flex items-center border border-border px-3 focus-within:border-primary">
                <FiMapPin className="mr-2 text-muted" size={18} />
                <input
                  id="city"
                  name="city"
                  type="text"
                  placeholder="e.g. Cairo, Aswan, Luxor"
                  required
                  className="w-full py-3 text-sm text-text outline-none"
                />
              </div>
            </div>
          </div>
        </fieldset>

        <fieldset className="space-y-5">
          <legend className={sectionTitleClass}>Store information</legend>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="storeName" className={labelClass}>
                Store name
              </label>
              <div className="flex items-center border border-border px-3 focus-within:border-primary">
                <FiHome className="mr-2 text-muted" size={18} />
                <input
                  id="storeName"
                  name="storeName"
                  type="text"
                  placeholder="What should we call your store?"
                  required
                  className="w-full py-3 text-sm text-text outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="craftCategory" className={labelClass}>
                Craft category
              </label>
              <select
                id="craftCategory"
                name="craftCategory"
                defaultValue=""
                required
                className={inputClass}
              >
                <option value="" disabled>
                  Select a category
                </option>
                <option value="pottery">Pottery & Ceramics</option>
                <option value="textiles">Textiles & Weaving</option>
                <option value="jewelry">Jewelry</option>
                <option value="leather">Leatherwork</option>
                <option value="woodwork">Woodwork</option>
                <option value="home-decor">Home Decor</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="storeDescription" className={labelClass}>
              Tell us about your craft
            </label>
            <textarea
              id="storeDescription"
              name="storeDescription"
              rows={4}
              placeholder="Describe what you make, your materials, and your process"
              required
              className={inputClass}
            />
          </div>
        </fieldset>

        <fieldset className="space-y-5">
          <legend className={sectionTitleClass}>Identity verification</legend>
          <p className="text-xs text-muted">
            Upload clear photos of your national ID. This is used to verify your
            identity and is never shared with buyers.
          </p>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="idFront" className={labelClass}>
                National ID — front
              </label>
              <label
                htmlFor="idFront"
                className="flex h-32 cursor-pointer flex-col items-center justify-center gap-2 border border-dashed border-border text-center transition hover:border-primary"
              >
                <FiUpload size={20} className="text-muted" />
                <span className="text-xs text-muted">
                  Click to upload front side
                </span>
                <input
                  id="idFront"
                  name="idFront"
                  type="file"
                  accept="image/*"
                  required
                  className="hidden"
                />
              </label>
            </div>

            <div>
              <label htmlFor="idBack" className={labelClass}>
                National ID — back
              </label>
              <label
                htmlFor="idBack"
                className="flex h-32 cursor-pointer flex-col items-center justify-center gap-2 border border-dashed border-border text-center transition hover:border-primary"
              >
                <FiUpload size={20} className="text-muted" />
                <span className="text-xs text-muted">
                  Click to upload back side
                </span>
                <input
                  id="idBack"
                  name="idBack"
                  type="file"
                  accept="image/*"
                  required
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </fieldset>

        <div className="flex items-start gap-2">
          <input
            id="terms"
            name="terms"
            type="checkbox"
            required
            className="mt-1 h-4 w-4 border-border"
          />
          <label htmlFor="terms" className="text-sm text-muted">
            I confirm that the information provided is accurate and I agree to
            Hirfaah&apos;s seller terms and verification process.
          </label>
        </div>

        <button
          type="submit"
          className="w-full border border-primary bg-primary px-4 py-3 text-sm font-medium text-text transition hover:opacity-90"
        >
          Submit application
        </button>
      </form>
    </div>
  );
}
