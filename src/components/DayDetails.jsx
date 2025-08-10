import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

const persianWeekdays = [
  "یکشنبه",
  "دوشنبه",
  "سه‌شنبه",
  "چهارشنبه",
  "پنج‌شنبه",
  "جمعه",
  "شنبه",
];

function formatDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}/${m}/${d}`;
}

function MultiDateSelector({ baseDate, selectedDates, setSelectedDates }) {
  const [dateList, setDateList] = useState([]);

  useEffect(() => {
    const list = [];
    for (let offset = 0; offset < 14; offset++) {
      const date = new Date(baseDate);
      date.setDate(date.getDate() + offset);
      list.push(date);
    }
    setDateList(list);
  }, [baseDate]);

  const toggleDate = (dateStr) => {
    if (selectedDates.includes(dateStr)) {
      setSelectedDates(selectedDates.filter((d) => d !== dateStr));
    } else {
      setSelectedDates([...selectedDates, dateStr]);
    }
  };

  return (
    <div className="p-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 max-h-56 overflow-y-auto">
      <h4 className="mb-3 text-lg font-semibold text-gray-800 dark:text-gray-200">انتخاب تاریخ‌های آینده برای اعمال برنامه</h4>
      <div className="grid grid-cols-2 gap-3">
        {dateList.map((date) => {
          const weekday = persianWeekdays[date.getDay()];
          const dateStr = formatDate(date);
          const isChecked = selectedDates.includes(dateStr);

          return (
            <label
              key={dateStr}
              className={`flex items-center gap-3 cursor-pointer rounded-md px-3 py-2
                ${isChecked ? "bg-indigo-600 text-white shadow-md" : "hover:bg-indigo-100 dark:hover:bg-indigo-700"}`}
            >
              <input
                type="checkbox"
                checked={isChecked}
                onChange={() => toggleDate(dateStr)}
                className="cursor-pointer w-5 h-5 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
              />
              <div className="select-none">
                <div className="font-semibold">{dateStr}</div>
                <div className="text-sm text-gray-500 dark:text-gray-400">{weekday}</div>
              </div>
            </label>
          );
        })}
      </div>
    </div>
  );
}

function DayDetails() {
  const { year, month, day } = useParams();
  const navigate = useNavigate();

  const pad2 = (num) => num.toString().padStart(2, "0");

  // بخش اول: برنامه کلاس‌ها
  const [classTitle, setClassTitle] = useState("");
  const [teacherName, setTeacherName] = useState("");
  const [courseName, setCourseName] = useState("");
  const [institutionName, setInstitutionName] = useState("");
  const [classDuration, setClassDuration] = useState(60); // دقیقه

  const [classSchedule, setClassSchedule] = useState([]);

  // بخش دوم: برنامه روزانه مطالعه
  const [subjectName, setSubjectName] = useState("");
  const [activityType, setActivityType] = useState("study"); // 'study' or 'test'
  const [studyDuration, setStudyDuration] = useState(60);
  const [numberOfTests, setNumberOfTests] = useState("");
  const [testsCountNotImportant, setTestsCountNotImportant] = useState(false);
  const [testSourceType, setTestSourceType] = useState("book"); // 'book' or 'mock'
  const [bookName, setBookName] = useState("");
  const [mockExamDetails, setMockExamDetails] = useState("");

  const [studyPlan, setStudyPlan] = useState([]);
  const [message, setMessage] = useState(null);

  const [selectedStudyDates, setSelectedStudyDates] = useState([]);

  const localStorageClassKey = `classSchedule_${year}_${pad2(month)}_${pad2(day)}`;
  const localStorageStudyKey = `studyPlan_${year}_${pad2(month)}_${pad2(day)}`;

  useEffect(() => {
    const savedClass = localStorage.getItem(localStorageClassKey);
    if (savedClass) setClassSchedule(JSON.parse(savedClass));

    const savedStudy = localStorage.getItem(localStorageStudyKey);
    if (savedStudy) setStudyPlan(JSON.parse(savedStudy));
  }, [localStorageClassKey, localStorageStudyKey]);

  const showSuccessMessage = (text) => {
    setMessage(text);
    setTimeout(() => setMessage(null), 3000);
  };

  const clearFormClass = () => {
    setClassTitle("");
    setTeacherName("");
    setCourseName("");
    setInstitutionName("");
    setClassDuration(60);
  };

  const clearFormStudy = () => {
    setSubjectName("");
    setActivityType("study");
    setStudyDuration(60);
    setNumberOfTests("");
    setTestsCountNotImportant(false);
    setTestSourceType("book");
    setBookName("");
    setMockExamDetails("");
    setSelectedStudyDates([]);
  };

  const saveClass = () => {
    if (!classTitle || classTitle.trim() === "") {
      alert("لطفا نام کلاس را وارد کنید");
      return;
    }
    if (!classDuration || isNaN(classDuration) || classDuration <= 0) {
      alert("لطفا مدت کلاس را به درستی وارد کنید (دقیقه)");
      return;
    }

    const newEntry = {
      id: Date.now(),
      classTitle: classTitle.trim(),
      teacherName: teacherName.trim(),
      courseName: courseName.trim(),
      institutionName: institutionName.trim(),
      durationMinutes: Number(classDuration),
    };

    const updated = [...classSchedule, newEntry];
    setClassSchedule(updated);
    localStorage.setItem(localStorageClassKey, JSON.stringify(updated));

    clearFormClass();
    showSuccessMessage("برنامه کلاسی با موفقیت ثبت شد");
  };

  const saveStudy = () => {
    if (!subjectName || subjectName.trim() === "") {
      alert("لطفا نام درس را وارد کنید");
      return;
    }

    if (activityType === "study") {
      if (!studyDuration || isNaN(studyDuration) || studyDuration <= 0) {
        alert("لطفا مدت زمان مطالعه را به درستی وارد کنید (دقیقه)");
        return;
      }
    } else if (activityType === "test") {
      if (!testsCountNotImportant) {
        if (!numberOfTests || isNaN(numberOfTests) || numberOfTests <= 0) {
          alert("لطفا تعداد تست را وارد کنید یا گزینه 'تعداد مهم نیست' را فعال کنید");
          return;
        }
      }

      if (testSourceType === "book") {
        if (!bookName || bookName.trim() === "") {
          alert("لطفا نام کتاب کمک‌آموزشی را وارد کنید");
          return;
        }
      } else {
        if (!mockExamDetails || mockExamDetails.trim() === "") {
          alert("لطفا مشخصات آزمون آزمایشی را وارد کنید");
          return;
        }
      }
    }

    const newEntry = {
      id: Date.now(),
      subjectName: subjectName.trim(),
      activityType,
      studyDuration: activityType === "study" ? Number(studyDuration) : null,
      numberOfTests: activityType === "test" ? (testsCountNotImportant ? null : Number(numberOfTests)) : null,
      testsCountNotImportant: activityType === "test" ? testsCountNotImportant : false,
      testSourceType: activityType === "test" ? testSourceType : null,
      bookName: activityType === "test" && testSourceType === "book" ? bookName.trim() : null,
      mockExamDetails: activityType === "test" && testSourceType === "mock" ? mockExamDetails.trim() : null,
    };

    const updated = [...studyPlan, newEntry];
    setStudyPlan(updated);
    localStorage.setItem(localStorageStudyKey, JSON.stringify(updated));

    // اگر کاربر تاریخ‌های آینده انتخاب کرده بود، برای آن تاریخ‌ها هم ذخیره کن
    selectedStudyDates.forEach((dateStr) => {
      const key = `studyPlan_${dateStr.replace(/\//g, "_")}`;
      let existing = [];
      try {
        const json = localStorage.getItem(key);
        if (json) existing = JSON.parse(json);
      } catch {
        existing = [];
      }

      existing.push({
        ...newEntry,
        id: Date.now() + Math.floor(Math.random() * 1000),
      });

      localStorage.setItem(key, JSON.stringify(existing));
    });

    clearFormStudy();
    showSuccessMessage("برنامه مطالعه با موفقیت ثبت شد");
  };

  const baseDate = new Date(Number(year), Number(month) - 1, Number(day));

  return (
    <div className="max-w-md mx-auto p-6 bg-white dark:bg-gray-900 rounded-lg shadow-lg font-vazir min-h-screen">
      <header className="flex justify-between mb-6 items-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-200">
          روز {pad2(day)}/{pad2(month)}/{year}
        </h2>

        <div className="flex gap-2">
          <button
            onClick={() => navigate(`/plans/${year}/${pad2(month)}/${pad2(day)}`)}
            className="bg-blue-600 hover:bg-blue-700 text-white py-1 px-3 rounded"
            title="رفتن به صفحه برنامه‌ها"
          >
            برنامه‌ها
          </button>

          <button
            onClick={() => navigate("/")}
            className="bg-gray-600 hover:bg-gray-700 text-white py-1 px-3 rounded"
            title="بازگشت به صفحه اصلی"
          >
            صفحه اصلی
          </button>
        </div>
      </header>

      {message && (
        <div className="bg-green-200 text-green-800 p-2 mb-4 rounded text-center font-semibold">
          {message}
        </div>
      )}

      {/* فرم ثبت کلاس */}
      <section className="mb-10">
        <h3 className="text-xl font-semibold mb-4 text-indigo-700 dark:text-indigo-300">افزودن برنامه کلاس</h3>

        <input
          type="text"
          value={classTitle}
          onChange={(e) => setClassTitle(e.target.value)}
          placeholder="اسم کلاس"
          className="w-full p-2 rounded border border-gray-300 dark:border-gray-700 mb-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
        />

        <input
          type="text"
          value={teacherName}
          onChange={(e) => setTeacherName(e.target.value)}
          placeholder="نام استاد (اختیاری)"
          className="w-full p-2 rounded border border-gray-300 dark:border-gray-700 mb-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
        />

        <input
          type="text"
          value={courseName}
          onChange={(e) => setCourseName(e.target.value)}
          placeholder="نام درس"
          className="w-full p-2 rounded border border-gray-300 dark:border-gray-700 mb-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
        />

        <input
          type="text"
          value={institutionName}
          onChange={(e) => setInstitutionName(e.target.value)}
          placeholder="نام موسسه (اختیاری)"
          className="w-full p-2 rounded border border-gray-300 dark:border-gray-700 mb-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
        />

        <input
          type="number"
          min={1}
          value={classDuration}
          onChange={(e) => setClassDuration(e.target.value)}
          placeholder="مدت کلاس (دقیقه)"
          className="w-full p-2 rounded border border-gray-300 dark:border-gray-700 mb-4 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
        />

        <button
          onClick={saveClass}
          className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded transition"
        >
          افزودن کلاس
        </button>
      </section>

      {/* فرم برنامه مطالعه */}
      <section>
        <h3 className="text-xl font-semibold mb-4 text-green-700 dark:text-green-300">افزودن برنامه روزانه مطالعه</h3>

        <input
          type="text"
          value={subjectName}
          onChange={(e) => setSubjectName(e.target.value)}
          placeholder="نام درس"
          className="w-full p-2 rounded border border-gray-300 dark:border-gray-700 mb-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
        />

        <div className="flex gap-4 mb-4 justify-center">
          <button
            className={`px-4 py-2 rounded-full font-semibold transition ${
              activityType === "study"
                ? "bg-indigo-600 text-white shadow-lg"
                : "bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-300 hover:bg-indigo-500 hover:text-white"
            }`}
            onClick={() => setActivityType("study")}
          >
            مطالعه عادی
          </button>

          <button
            className={`px-4 py-2 rounded-full font-semibold transition ${
              activityType === "test"
                ? "bg-indigo-600 text-white shadow-lg"
                : "bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-300 hover:bg-indigo-500 hover:text-white"
            }`}
            onClick={() => setActivityType("test")}
          >
            تست‌زنی
          </button>
        </div>

        {activityType === "study" && (
          <>
            <input
              type="number"
              min={1}
              value={studyDuration}
              onChange={(e) => setStudyDuration(e.target.value)}
              placeholder="مدت زمان مطالعه (دقیقه)"
              className="w-full p-2 rounded border border-gray-300 dark:border-gray-700 mb-4 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
            />
          </>
        )}

        {activityType === "test" && (
          <>
            <div className="flex gap-2 mb-2 items-center">
              <input
                type="number"
                min={1}
                value={numberOfTests}
                onChange={(e) => setNumberOfTests(e.target.value)}
                placeholder="تعداد تست (اگر مهم نیست گزینه را فعال کنید)"
                className="w-full p-2 rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                disabled={testsCountNotImportant}
              />
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={testsCountNotImportant}
                  onChange={(e) => setTestsCountNotImportant(e.target.checked)}
                  className="w-4 h-4"
                />
                <span>تعداد مهم نیست</span>
              </label>
            </div>

            <div className="mb-4">
              <label className="block mb-2">منبع تست</label>
              <select
                value={testSourceType}
                onChange={(e) => setTestSourceType(e.target.value)}
                className="w-full p-2 rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
              >
                <option value="book">کتاب کمک‌آموزشی</option>
                <option value="mock">آزمون آزمایشی</option>
              </select>

              {testSourceType === "book" && (
                <input
                  type="text"
                  value={bookName}
                  onChange={(e) => setBookName(e.target.value)}
                  placeholder="نام کتاب کمک‌آموزشی"
                  className="w-full p-2 rounded border border-gray-300 dark:border-gray-700 mt-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                />
              )}

              {testSourceType === "mock" && (
                <input
                  type="text"
                  value={mockExamDetails}
                  onChange={(e) => setMockExamDetails(e.target.value)}
                  placeholder="مشخصات آزمون آزمایشی (نام، تاریخ، توضیحات)"
                  className="w-full p-2 rounded border border-gray-300 dark:border-gray-700 mt-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                />
              )}
            </div>
          </>
        )}

        <div className="mb-4">
          <MultiDateSelector
            baseDate={baseDate}
            selectedDates={selectedStudyDates}
            setSelectedDates={setSelectedStudyDates}
          />
        </div>

        <button
          onClick={saveStudy}
          className="w-full py-2 bg-green-600 hover:bg-green-700 text-white font-semibold rounded transition"
        >
          افزودن برنامه مطالعه
        </button>
      </section>
    </div>
  );
}

export default DayDetails;
