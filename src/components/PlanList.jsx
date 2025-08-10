import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

function ConfirmModal({ message, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-sm w-full shadow-lg text-center">
        <p className="mb-6 text-gray-900 dark:text-gray-100">{message}</p>
        <div className="flex justify-center gap-4">
          <button
            onClick={onConfirm}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded"
          >
            تایید
          </button>
          <button
            onClick={onCancel}
            className="px-4 py-2 bg-gray-300 hover:bg-gray-400 rounded"
          >
            انصراف
          </button>
        </div>
      </div>
    </div>
  );
}

function PlanList() {
  const { year, month, day } = useParams();
  const navigate = useNavigate();

  const [classSchedule, setClassSchedule] = useState([]);
  const [studyPlan, setStudyPlan] = useState([]);

  const localStorageClassKey = `classSchedule_${year}_${month}_${day}`;
  const localStorageStudyKey = `studyPlan_${year}_${month}_${day}`;

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmMessage, setConfirmMessage] = useState("");
  const [confirmAction, setConfirmAction] = useState(() => {});

  useEffect(() => {
    const savedClass = localStorage.getItem(localStorageClassKey);
    if (savedClass) setClassSchedule(JSON.parse(savedClass));

    const savedStudy = localStorage.getItem(localStorageStudyKey);
    if (savedStudy) setStudyPlan(JSON.parse(savedStudy));
  }, [localStorageClassKey, localStorageStudyKey]);

  const goToAddEdit = () => {
    navigate(`/day/${year}/${month}/${day}`);
  };

  const askDeleteClass = (id) => {
    setConfirmMessage("آیا مطمئن هستید که این کلاس حذف شود؟");
    setConfirmAction(() => () => {
      const updated = classSchedule.filter((c) => c.id !== id);
      setClassSchedule(updated);
      localStorage.setItem(localStorageClassKey, JSON.stringify(updated));
      setConfirmOpen(false);
    });
    setConfirmOpen(true);
  };

  const askDeleteStudy = (id) => {
    setConfirmMessage("آیا مطمئن هستید که این برنامه مطالعه حذف شود؟");
    setConfirmAction(() => () => {
      const updated = studyPlan.filter((s) => s.id !== id);
      setStudyPlan(updated);
      localStorage.setItem(localStorageStudyKey, JSON.stringify(updated));
      setConfirmOpen(false);
    });
    setConfirmOpen(true);
  };

  return (
    <div className="max-w-3xl mx-auto p-6 bg-white dark:bg-gray-900 rounded-lg shadow-lg font-vazir min-h-screen">
      <header className="mb-6 flex flex-col sm:flex-row justify-between items-center gap-3">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-200">
          برنامه روز {day}/{month}/{year}
        </h2>
        <div className="flex gap-3 flex-wrap">
          <button
            onClick={goToAddEdit}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded transition"
          >
            افزودن یا ویرایش برنامه
          </button>
          <button
            onClick={() => navigate("/")}
            className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded transition"
          >
            بازگشت به صفحه اصلی
          </button>
        </div>
      </header>

      {/* کلاس‌ها */}
      <section className="mb-8">
        <h3 className="text-2xl font-semibold text-indigo-700 dark:text-indigo-300 mb-4">
          برنامه کلاس‌ها
        </h3>
        {classSchedule.length === 0 ? (
          <p className="text-gray-600 dark:text-gray-400">کلاسی ثبت نشده است.</p>
        ) : (
          <ul className="space-y-3">
            {classSchedule.map((cls) => (
              <li
                key={cls.id}
                className="flex flex-col sm:flex-row justify-between items-start sm:items-center border rounded p-3 bg-gray-100 dark:bg-gray-800"
              >
                <div className="flex flex-col gap-1">
                  <strong className="text-lg">{cls.classTitle}</strong>
                  {cls.teacherName && <span>استاد: {cls.teacherName}</span>}
                  {cls.courseName && <span>درس: {cls.courseName}</span>}
                  {cls.institutionName && <span>موسسه: {cls.institutionName}</span>}
                  <span>مدت: {cls.durationMinutes} دقیقه</span>
                </div>
                <div className="flex gap-3 mt-3 sm:mt-0">
                  <button
                    onClick={() => askDeleteClass(cls.id)}
                    className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded shadow transition"
                  >
                    حذف
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* برنامه مطالعه */}
      <section>
        <h3 className="text-2xl font-semibold text-green-700 dark:text-green-300 mb-4">
          برنامه مطالعه
        </h3>
        {studyPlan.length === 0 ? (
          <p className="text-gray-600 dark:text-gray-400">برنامه مطالعه ثبت نشده است.</p>
        ) : (
          <ul className="space-y-3">
            {studyPlan.map((study) => (
              <li
                key={study.id}
                className="flex flex-col sm:flex-row justify-between items-start sm:items-center border rounded p-3 bg-gray-100 dark:bg-gray-800"
              >
                <div className="flex flex-col gap-1">
                  <strong className="text-lg">{study.subjectName}</strong>
                  <span>
                    نوع فعالیت:{" "}
                    {study.activityType === "study" ? "مطالعه" : "تست‌زنی"}
                  </span>
                  {study.activityType === "study" && (
                    <span>مدت مطالعه: {study.studyDuration} دقیقه</span>
                  )}
                  {study.activityType === "test" && (
                    <>
                      <span>
                        تعداد تست:{" "}
                        {study.testsCountNotImportant
                          ? "مهم نیست"
                          : study.numberOfTests}
                      </span>
                      <span>
                        منبع:{" "}
                        {study.testSourceType === "book"
                          ? `کتاب ${study.bookName}`
                          : `آزمون ${study.mockExamDetails}`}
                      </span>
                    </>
                  )}
                </div>
                <div className="flex gap-3 mt-3 sm:mt-0">
                  <button
                    onClick={() => askDeleteStudy(study.id)}
                    className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded shadow transition"
                  >
                    حذف
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {confirmOpen && (
        <ConfirmModal
          message={confirmMessage}
          onConfirm={confirmAction}
          onCancel={() => setConfirmOpen(false)}
        />
      )}
    </div>
  );
}

export default PlanList;
