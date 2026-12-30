import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Briefcase,
  Calendar,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  Clock,
  Play,
} from "lucide-react";
import DashboardLayout from "../../components/DashboardLayout";
import { jobPostingsAPI, landingConfigAPI } from "../../utils/api.js";
import { convertJobToComponentFormat, getVacancyIcon } from "../Landing/Jobspage";

export default function ApplicantJobs() {
  const navigate = useNavigate();
  const [latestJobs, setLatestJobs] = useState([]);
  const [oldJobs, setOldJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [careersYoutubeUrl, setCareersYoutubeUrl] = useState("");
  const [loadingYoutubeUrl, setLoadingYoutubeUrl] = useState(true);
  const [youtubeNotice, setYoutubeNotice] = useState("");

  useEffect(() => {
    let mounted = true;
    landingConfigAPI
      .getCareersYoutubeUrl()
      .then((res) => {
        if (!mounted) return;
        setCareersYoutubeUrl(String(res?.careersYoutubeUrl || "").trim());
      })
      .catch(() => {
        if (mounted) setCareersYoutubeUrl("");
      })
      .finally(() => {
        if (mounted) setLoadingYoutubeUrl(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setLoading(true);
        const response = await jobPostingsAPI.getAll({
          status: "all",
          limit: 100,
        });
        if (response.success && response.data?.postings) {
          const allJobs = response.data.postings.map(convertJobToComponentFormat);
          const active = allJobs.filter((j) => j.isNew);
          const inactive = allJobs.filter((j) => !j.isNew);

          const sortByDate = (list) =>
            list.sort((a, b) => {
              const ja = response.data.postings.find((p) => p._id === a.id);
              const jb = response.data.postings.find((p) => p._id === b.id);
              return new Date(jb?.createdAt || 0) - new Date(ja?.createdAt || 0);
            });

          setLatestJobs(sortByDate(active));
          setOldJobs(sortByDate(inactive));
        } else {
          setLatestJobs([]);
          setOldJobs([]);
        }
      } catch {
        setLatestJobs([]);
        setOldJobs([]);
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, []);

  const openDetail = (job) => {
    navigate(`/job-postings/view/${job.id}`);
  };

  const handleUnavailableYoutube = () => {
    setYoutubeNotice(
      loadingYoutubeUrl
        ? "Loading tutorial video link..."
        : "Tutorial video is not configured yet."
    );
  };

  return (
    <DashboardLayout activePath="/applicant/jobs">
      <div className="min-h-screen bg-[#F5F8F6] p-4 sm:p-6 overflow-x-hidden">
        <div className="max-w-[99rem] mx-auto space-y-5">
          {/* Page Header */}
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#159447] shrink-0 mt-0.5">
              <Briefcase className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#172033] leading-snug">
                Job Postings / रिक्ति (Vacancies)
              </h1>
              <p className="text-xs sm:text-sm text-gray-600 mt-0.5">
                View the latest and old vacancies, and get complete guidance to fill the application form.
              </p>
            </div>
          </div>

          {/* Compact Watch Complete Form Process Banner */}
          <div className="rounded-xl bg-[#EEF9EF] border border-emerald-200/80 shadow-2xs px-4 py-2.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-white border border-emerald-200 flex items-center justify-center text-[#159447] shrink-0">
                  <ClipboardCheck className="w-4.5 h-4.5" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm font-extrabold text-[#14532D] leading-snug">
                    पूरा आवेदन फॉर्म कैसे भरें?
                  </h2>
                  <p className="text-xs font-bold text-[#166534] leading-snug">
                    Watch the Complete Form Process
                  </p>
                </div>
              </div>

              <div className="flex flex-col items-start sm:items-end shrink-0 gap-1">
                {careersYoutubeUrl ? (
                  <a
                    href={careersYoutubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 min-w-[122px] h-[40px] px-3.5 rounded-lg bg-white hover:bg-red-50 border border-red-200 text-[#DC2626] text-xs font-bold shadow-2xs transition-colors whitespace-nowrap"
                  >
                    <span className="w-5 h-3.5 rounded bg-[#EF1919] flex items-center justify-center shrink-0">
                      <Play className="w-2.5 h-2.5 text-white fill-white ml-0.5" />
                    </span>
                    <span>Watch Video</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    aria-disabled="true"
                    onClick={handleUnavailableYoutube}
                    className="inline-flex items-center justify-center gap-2 min-w-[122px] h-[40px] px-3.5 rounded-lg bg-white border border-red-200 text-[#DC2626] opacity-65 text-xs font-bold shadow-2xs cursor-not-allowed whitespace-nowrap"
                  >
                    <span className="w-5 h-3.5 rounded bg-[#EF1919] flex items-center justify-center shrink-0">
                      <Play className="w-2.5 h-2.5 text-white fill-white ml-0.5" />
                    </span>
                    <span>Watch Video</span>
                  </button>
                )}
                {youtubeNotice && (
                  <span className="text-[11px] text-gray-600">{youtubeNotice}</span>
                )}
              </div>
            </div>
          </div>

          {/* Two-Column Vacancy Sections */}
          {loading ? (
            <div className="bg-white rounded-2xl border border-[#E2ECE5] p-10 text-center text-gray-600 text-sm font-medium">
              Loading vacancies...
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              {/* Left Section – Latest Vacancies */}
              <section className="bg-white rounded-2xl border border-emerald-200/80 shadow-xs overflow-hidden">
                <div className="bg-[#EEF9EF] border-b border-emerald-200/70 px-5 py-3.5 flex items-center justify-between gap-2">
                  <h2 className="text-sm sm:text-base font-extrabold text-[#14532D] flex items-center gap-2 min-w-0">
                    <Calendar className="w-5 h-5 text-[#159447] shrink-0" />
                    <span className="leading-snug">नवीनतम रिक्तियाँ / Latest Vacancies</span>
                  </h2>
                  <span className="px-3 py-1 rounded-full bg-[#159447] text-white text-xs font-bold shrink-0">
                    Total: {latestJobs.length}
                  </span>
                </div>

                <div className="divide-y divide-gray-100">
                  {latestJobs.length > 0 ? (
                    latestJobs.map((job) => (
                      <div
                        key={job.id}
                        onClick={() => openDetail(job)}
                        className="p-4 sm:px-5 hover:bg-emerald-50/40 transition-colors cursor-pointer flex items-start gap-3"
                      >
                        <div className="shrink-0 mt-0.5">{getVacancyIcon(job, false)}</div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-sm font-bold text-[#172033] leading-snug break-words">
                            {job.title}
                            {job.advt ? ` Advt. No. ${job.advt}` : ""}
                          </h3>
                          {job.titleHi && (
                            <p className="text-xs sm:text-[13px] text-gray-700 font-medium mt-1 leading-relaxed break-words">
                              {job.titleHi}
                              {job.advt ? ` ${job.advt}` : ""}
                            </p>
                          )}
                          <div className="mt-2">
                            <span className="inline-block px-2.5 py-0.5 rounded bg-[#159447] text-white text-[10.5px] font-bold tracking-wide">
                              NEW
                            </span>
                          </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-[#159447] shrink-0 mt-1" />
                      </div>
                    ))
                  ) : (
                    <div className="p-8 text-center text-gray-500 text-sm">
                      No active vacancies at the moment.
                    </div>
                  )}
                </div>
              </section>

              {/* Right Section – Old Vacancies */}
              <section className="bg-white rounded-2xl border border-red-200/80 shadow-xs overflow-hidden">
                <div className="bg-[#FEF2F2] border-b border-red-200/70 px-5 py-3.5 flex items-center justify-between gap-2">
                  <h2 className="text-sm sm:text-base font-extrabold text-[#991B1B] flex items-center gap-2 min-w-0">
                    <Clock className="w-5 h-5 text-[#DC2626] shrink-0" />
                    <span className="leading-snug">पुरानी रिक्तियाँ / Old Vacancies</span>
                  </h2>
                  <span className="px-3 py-1 rounded-full bg-[#FEE2E2] text-[#991B1B] text-xs font-bold shrink-0">
                    Total: {oldJobs.length}
                  </span>
                </div>

                <div className="divide-y divide-gray-100">
                  {oldJobs.length > 0 ? (
                    oldJobs.map((job) => (
                      <div
                        key={job.id}
                        onClick={() => openDetail(job)}
                        className="p-4 sm:px-5 hover:bg-slate-50 transition-colors cursor-pointer flex items-start gap-3"
                      >
                        <div className="shrink-0 mt-0.5">{getVacancyIcon(job, true)}</div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-sm font-bold text-[#334155] leading-snug break-words">
                            {job.title}
                            {job.advt ? ` Advt. No. ${job.advt}` : ""}
                          </h3>
                          {job.titleHi && (
                            <p className="text-xs sm:text-[13px] text-gray-600 font-medium mt-1 leading-relaxed break-words">
                              {job.titleHi}
                              {job.advt ? ` ${job.advt}` : ""}
                            </p>
                          )}
                          <div className="mt-2">
                            <span className="inline-block px-2.5 py-0.5 rounded bg-gray-500 text-white text-[10.5px] font-bold tracking-wide">
                              INACTIVE / EXPIRED
                            </span>
                          </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-gray-400 shrink-0 mt-1" />
                      </div>
                    ))
                  ) : (
                    <div className="py-12 px-6 text-center">
                      <div className="w-14 h-14 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center mx-auto mb-3 text-slate-400">
                        <ClipboardList className="w-7 h-7" />
                      </div>
                      <p className="text-sm font-bold text-[#334155]">
                        कोई पुरानी रिक्ति उपलब्ध नहीं है।
                      </p>
                      <p className="text-xs sm:text-sm text-gray-500 mt-1">
                        No old vacancies to display.
                      </p>
                    </div>
                  )}
                </div>
              </section>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
