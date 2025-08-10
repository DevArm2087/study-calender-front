import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

function pad2(num) {
  return num.toString().padStart(2, "0");
}

function formatDate(year, month, day) {
  return `${pad2(day)}/${pad2(month)}/${year}`;
}

function ShareView() {
  const location = useLocation();
  const [plansByDay, setPlansByDay] = useState([]);

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const daysParam = searchParams.get("days");
    if (!daysParam) {
      setPlansByDay([]);
      return;
    }

    const daysArray = daysParam.split(",");

    const loadedPlans = daysArray.map((dayStr) => {
      const [year, month, day] = dayStr.split("-");

      const classKey = `classSchedule_${year}_${pad2(month)}_${pad2(day)}`;
      const studyKey = `studyPlan_${year}_${pad2(month)}_${pad2(day)}`;

      let classSchedule = [];
      let studyPlan = [];

      try {
        const savedClass = localStorage.getItem(classKey);
        if (savedClass) classSchedule = JSON.parse(savedClass);
      } catch {}

      try {
        const savedStudy = localStorage.getItem(studyKey);
        if (savedStudy) studyPlan = JSON.parse(savedStudy);
      } catch {}

      return {
        dateStr: formatDate(year, month, day),
        classSchedule,
        studyPlan,
      };
    });

    setPlansByDay(loadedPlans);
  }, [location.search]);

  if (!plansByDay.length) {
    return (
      <div className="max-w-md mx-auto p-6 text-center text-gray-600 dark:text-gray-300">
        هیچ برنامه‌ای برای نمایش وجود ندارد.
      </div>
    );
  }

  return (
    <div
      className="max-w-4xl mx-auto p-6 space-y-8 font-vazir text-gray-900 dark:text-gray-200"
      dir="rtl"
    >
      {plansByDay.map(({ dateStr, classSchedule, studyPlan }) => (
        <div
          key={dateStr}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700"
        >
          <h2 className="text-2xl font-bold mb-6 border-b border-indigo-400 pb-2 text-center">
            برنامه روز {dateStr}
          </h2>

          {/* برنامه کلاس‌ها */}
          <div className="mb-8">
            <h3 className="text-xl font-semibold text-indigo-700 dark:text-indigo-300 mb-4 flex items-center gap-2">
              📚 برنامه کلاس‌ها
            </h3>
            {classSchedule.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400">
                کلاسی ثبت نشده است.
              </p>
            ) : (
              <div className="grid gap-4">
                {classSchedule.map((cls) => (
                  <div
                    key={cls.id}
                    className="bg-indigo-50 dark:bg-indigo-900/30 p-4 rounded-lg shadow-sm border border-indigo-200 dark:border-indigo-700"
                  >
                    <div className="text-lg font-bold text-indigo-800 dark:text-indigo-200">
                      {cls.classTitle}
                    </div>
                    <div className="mt-2 space-y-1 text-sm text-gray-700 dark:text-gray-300">
                      {cls.teacherName && <div>👨‍🏫 استاد: {cls.teacherName}</div>}
                      {cls.courseName && <div>📖 درس: {cls.courseName}</div>}
                      {cls.institutionName && <div>🏫 موسسه: {cls.institutionName}</div>}
                      <div>⏳ مدت: {cls.durationMinutes} دقیقه</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* برنامه مطالعه */}
          <div>
            <h3 className="text-xl font-semibold text-green-700 dark:text-green-400 mb-4 flex items-center gap-2">
              📖 برنامه مطالعه
            </h3>
            {studyPlan.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400">
                برنامه مطالعه ثبت نشده است.
              </p>
            ) : (
              <div className="grid gap-4">
                {studyPlan.map((study) => (
                  <div
                    key={study.id}
                    className="bg-green-50 dark:bg-green-900/30 p-4 rounded-lg shadow-sm border border-green-200 dark:border-green-700"
                  >
                    <div className="text-lg font-bold text-green-800 dark:text-green-200">
                      {study.subjectName}
                    </div>
                    <div className="mt-2 space-y-1 text-sm text-gray-700 dark:text-gray-300">
                      <div>
                        📌 نوع فعالیت:{" "}
                        {study.activityType === "study" ? "مطالعه" : "تست‌زنی"}
                      </div>
                      {study.activityType === "study" && (
                        <div>⏳ مدت مطالعه: {study.studyDuration} دقیقه</div>
                      )}
                      {study.activityType === "test" && (
                        <>
                          <div>
                            📝 تعداد تست:{" "}
                            {study.testsCountNotImportant
                              ? "مهم نیست"
                              : study.numberOfTests}
                          </div>
                          <div>
                            📚 منبع:{" "}
                            {study.testSourceType === "book"
                              ? `کتاب ${study.bookName}`
                              : `آزمون ${study.mockExamDetails}`}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export default ShareView;
