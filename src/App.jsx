import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Download,
  Edit3,
  Eye,
  FileText,
  Plus,
  Printer,
  Search,
  Trash2,
  X
} from 'lucide-react';

const STORAGE_KEY = 'flourish-evaluation-records';

const improvementFields = [
  'الدخل',
  'الأمن الغذائي',
  'السكن',
  'الصحة',
  'التعليم',
  'اتخاذ القرار',
  'الثقة بالنفس',
  'العلاقات'
];

const scoreMap = {
  'تحسن كبير': 3,
  'تحسن بسيط': 2,
  'لم يتغير': 1,
  'أصبح أسوأ': 0
};

const scoreLabels = Object.keys(scoreMap);
const graduationStatuses = ['تخرج ناجح', 'على الطريق', 'لم ينجح'];
const countryOptions = [
  'الجارحي',
  'هور',
  'السنبلاوين',
  'عزبة شاهين',
  'ابو شحاتة',
  'كوم المحرص',
  'بني عبيد',
  'منتوت',
  'الابعدية',
  'الحواصلية',
  'ابوقرقاص'
];

const emptyRecord = {
  visitDate: new Date().toISOString().slice(0, 10),
  researcherName: '',
  householdHead: '',
  country: '',
  goalsAchievement: '',
  changeExamples: '',
  previousRedIndicators: '',
  redIndicatorsChanged: '',
  savedBefore: '',
  savesNow: '',
  inSavingsGroup: '',
  savingsBenefit: '',
  trainings: '',
  mostImpactfulTraining: '',
  usedSkill: '',
  receivedAsset: '',
  assetType: '',
  assetStatus: '',
  assetChallenges: '',
  facilitatorVisits: '',
  influentialAdvice: '',
  improvements: Object.fromEntries(improvementFields.map((field) => [field, ''])),
  futurePlan: '',
  financialCrisis: '',
  adviceForFamilies: '',
  supervisorImpression: '',
  graduationStatus: '',
  graduationJustification: ''
};

const steps = [
  { title: 'البيانات الأساسية', accent: 'blue' },
  { title: 'مراجعة رحلة الأسرة', accent: 'yellow' },
  { title: 'تقييم الأثر', accent: 'green' },
  { title: 'قياس التغيير', accent: 'red' },
  { title: 'الاستدامة', accent: 'purple' },
  { title: 'تقييم المشرف', accent: 'dark' }
];

function App() {
  const [records, setRecords] = useState([]);
  const [view, setView] = useState('dashboard');
  const [editingId, setEditingId] = useState(null);
  const [selectedRecord, setSelectedRecord] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      setRecords(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  }, [records]);

  function saveRecord(record) {
    if (editingId) {
      setRecords((current) =>
        current.map((item) =>
          item.id === editingId ? { ...record, id: editingId, updatedAt: new Date().toISOString() } : item
        )
      );
    } else {
      setRecords((current) => [
        { ...record, id: crypto.randomUUID(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
        ...current
      ]);
    }
    setEditingId(null);
    setView('records');
  }

  function startNewRecord() {
    setEditingId(null);
    setSelectedRecord(null);
    setView('form');
  }

  function editRecord(record) {
    setEditingId(record.id);
    setSelectedRecord(record);
    setView('form');
  }

  function deleteRecord(id) {
    const ok = window.confirm('هل تريد حذف هذه الحالة نهائيًا؟');
    if (!ok) return;
    setRecords((current) => current.filter((record) => record.id !== id));
    setSelectedRecord(null);
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">مشروع الأثر الاجتماعي</p>
          <h1>نظام تقييم فلورش</h1>
        </div>
        <nav className="main-nav" aria-label="التنقل الرئيسي">
          <button className={view === 'dashboard' ? 'active' : ''} onClick={() => setView('dashboard')}>
            <BarChart3 size={19} />
            لوحة التحليل
          </button>
          <button className={view === 'records' ? 'active' : ''} onClick={() => setView('records')}>
            <ClipboardList size={19} />
            الحالات
          </button>
          <button className="primary" onClick={startNewRecord}>
            <Plus size={20} />
            إضافة حالة جديدة
          </button>
        </nav>
      </header>

      {view === 'dashboard' && <Dashboard records={records} onOpen={setSelectedRecord} onGoRecords={() => setView('records')} />}
      {view === 'records' && (
        <RecordsView records={records} onNew={startNewRecord} onEdit={editRecord} onDelete={deleteRecord} onOpen={setSelectedRecord} />
      )}
      {view === 'form' && (
        <EvaluationForm
          initialRecord={editingId ? selectedRecord : null}
          onSave={saveRecord}
          onCancel={() => {
            setEditingId(null);
            setView('records');
          }}
        />
      )}
      {selectedRecord && view !== 'form' && (
        <RecordDetails record={selectedRecord} onClose={() => setSelectedRecord(null)} onEdit={editRecord} onDelete={deleteRecord} />
      )}
    </main>
  );
}

function EvaluationForm({ initialRecord, onSave, onCancel }) {
  const [step, setStep] = useState(0);
  const [record, setRecord] = useState(() => structuredClone(initialRecord || emptyRecord));

  function update(field, value) {
    setRecord((current) => ({ ...current, [field]: value }));
  }

  function updateImprovement(field, value) {
    setRecord((current) => ({
      ...current,
      improvements: { ...current.improvements, [field]: value }
    }));
  }

  function submit(event) {
    event.preventDefault();
    if (!record.country) {
      window.alert('يرجى اختيار البلد قبل حفظ الاستمارة.');
      setStep(0);
      return;
    }
    onSave(record);
  }

  return (
    <form className="wizard" onSubmit={submit}>
      <section className="card">
        <div className="wizard-head">
          <div>
            <p className="eyebrow">استمارة جمع البيانات</p>
            <h2>{steps[step].title}</h2>
          </div>
          <button type="button" className="ghost icon-text" onClick={onCancel}>
            <X size={19} />
            إغلاق
          </button>
        </div>
        <div className="stepper">
          {steps.map((item, index) => (
            <button
              type="button"
              key={item.title}
              className={`${index === step ? 'active' : ''} ${item.accent}`}
              onClick={() => setStep(index)}
            >
              <span>{index + 1}</span>
              {item.title}
            </button>
          ))}
        </div>
      </section>

      {step === 0 && (
        <section className="card accent-blue">
          <div className="form-grid">
            <Input label="تاريخ الزيارة" type="date" value={record.visitDate} onChange={(value) => update('visitDate', value)} required />
            <Input label="اسم الباحث" value={record.researcherName} onChange={(value) => update('researcherName', value)} placeholder="اكتب اسم الباحث" required />
            <Input label="اسم رب الأسرة" value={record.householdHead} onChange={(value) => update('householdHead', value)} placeholder="اكتب اسم رب الأسرة" required />
            <Select label="البلد" value={record.country} options={countryOptions} emptyLabel="اختر البلد" onChange={(value) => update('country', value)} required />
          </div>
        </section>
      )}

      {step === 1 && (
        <section className="card accent-yellow">
          <RadioGroup
            label="إلى أي مدى تحققت الأهداف؟"
            value={record.goalsAchievement}
            options={['حققنا كل الأهداف', 'معظم الأهداف', 'بعض الأهداف', 'لم نحقق الكثير']}
            onChange={(value) => update('goalsAchievement', value)}
          />
          <Textarea label="اذكر أمثلة للتغيير" value={record.changeExamples} onChange={(value) => update('changeExamples', value)} placeholder="مثال: زيادة دخل، انتظام الأطفال في التعليم، تحسن التغذية..." />
          <Textarea label="مؤشرات كانت حمراء سابقًا" value={record.previousRedIndicators} onChange={(value) => update('previousRedIndicators', value)} placeholder="اكتب المؤشرات التي كانت تحتاج متابعة" />
          <RadioGroup label="هل تحولت إلى أصفر أو أخضر الآن؟" value={record.redIndicatorsChanged} options={['نعم', 'جزئيًا', 'لا']} onChange={(value) => update('redIndicatorsChanged', value)} />
        </section>
      )}

      {step === 2 && (
        <section className="impact-stack">
          <div className="card accent-green">
            <h3>الادخار والوعي المالي</h3>
            <RadioGroup label="هل كنتم تدخرون قبل المشروع؟" value={record.savedBefore} options={['نعم', 'لا']} onChange={(value) => update('savedBefore', value)} />
            <RadioGroup label="هل تدخرون الآن؟" value={record.savesNow} options={['بانتظام', 'أحيانًا', 'لا']} onChange={(value) => update('savesNow', value)} />
            <RadioGroup label="هل أنتم ضمن مجموعة ادخار؟" value={record.inSavingsGroup} options={['نعم', 'لا']} onChange={(value) => update('inSavingsGroup', value)} />
            <Textarea label="ما أهم فائدة حصلتم عليها؟" value={record.savingsBenefit} onChange={(value) => update('savingsBenefit', value)} />
          </div>
          <div className="card accent-green">
            <h3>التدريب والمهارات</h3>
            <Textarea label="ما أهم التدريبات التي حصلتم عليها؟" value={record.trainings} onChange={(value) => update('trainings', value)} />
            <Input label="ما أكثر تدريب كان له تأثير؟" value={record.mostImpactfulTraining} onChange={(value) => update('mostImpactfulTraining', value)} />
            <RadioGroup label="هل استخدمتم المهارة؟" value={record.usedSkill} options={['نعم بشكل كبير', 'بشكل بسيط', 'لا']} onChange={(value) => update('usedSkill', value)} />
          </div>
          <div className="card accent-green">
            <h3>الأصول الإنتاجية</h3>
            <RadioGroup label="هل حصلتم على أصل إنتاجي؟" value={record.receivedAsset} options={['نعم', 'لا']} onChange={(value) => update('receivedAsset', value)} />
            <Input label="ما نوعه؟" value={record.assetType} onChange={(value) => update('assetType', value)} placeholder="مثال: ماشية، ماكينة، أدوات عمل" />
            <RadioGroup label="هل ما زال يعمل؟" value={record.assetStatus} options={['يعمل بكفاءة', 'إنتاجه قل', 'تم بيعه أو فقد']} onChange={(value) => update('assetStatus', value)} />
            <Textarea label="ما التحديات؟" value={record.assetChallenges} onChange={(value) => update('assetChallenges', value)} />
          </div>
          <div className="card accent-green">
            <h3>التوجيه والدعم</h3>
            <RadioGroup label="تقييم زيارات الميسر" value={record.facilitatorVisits} options={['مفيدة جدًا', 'مفيدة إلى حد ما', 'غير مفيدة']} onChange={(value) => update('facilitatorVisits', value)} />
            <Textarea label="ما أهم نصيحة أثرت فيكم؟" value={record.influentialAdvice} onChange={(value) => update('influentialAdvice', value)} />
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="card accent-red">
          <p className="section-note">استخدم نفس المقياس لكل مجال حتى تكون النتائج قابلة للمقارنة.</p>
          <div className="change-grid">
            {improvementFields.map((field) => (
              <RadioGroup
                key={field}
                compact
                label={field}
                value={record.improvements[field]}
                options={scoreLabels}
                onChange={(value) => updateImprovement(field, value)}
              />
            ))}
          </div>
        </section>
      )}

      {step === 4 && (
        <section className="card accent-purple">
          <Textarea label="ما خطتكم للمستقبل؟" value={record.futurePlan} onChange={(value) => update('futurePlan', value)} />
          <Textarea label="هل تستطيعون مواجهة أزمة مالية؟ كيف؟" value={record.financialCrisis} onChange={(value) => update('financialCrisis', value)} />
          <Textarea label="نصيحتكم لأسر جديدة" value={record.adviceForFamilies} onChange={(value) => update('adviceForFamilies', value)} />
        </section>
      )}

      {step === 5 && (
        <section className="card accent-dark">
          <Textarea label="الانطباع العام" value={record.supervisorImpression} onChange={(value) => update('supervisorImpression', value)} />
          <RadioGroup label="حالة التخرج" value={record.graduationStatus} options={graduationStatuses} onChange={(value) => update('graduationStatus', value)} />
          <Textarea label="التبرير" value={record.graduationJustification} onChange={(value) => update('graduationJustification', value)} />
        </section>
      )}

      <section className="form-actions">
        <button type="button" className="secondary" onClick={() => setStep((current) => Math.max(0, current - 1))} disabled={step === 0}>
          <ChevronRight size={20} />
          السابق
        </button>
        {step < steps.length - 1 ? (
          <button type="button" className="primary" onClick={() => setStep((current) => Math.min(steps.length - 1, current + 1))}>
            التالي
            <ChevronLeft size={20} />
          </button>
        ) : (
          <button type="submit" className="primary">
            حفظ الحالة
          </button>
        )}
      </section>
    </form>
  );
}

function Dashboard({ records, onOpen, onGoRecords }) {
  const [filters, setFilters] = useState({ researcher: '', country: '', fromDate: '', toDate: '', graduation: '' });
  const filtered = useFilteredRecords(records, filters);
  const analytics = useAnalytics(filtered);
  const allResearchers = [...new Set(records.map((record) => record.researcherName).filter(Boolean))];

  return (
    <div className="dashboard">
      <section className="card filters-card">
        <div className="card-title">
          <h2>لوحة التحليل</h2>
          <button className="secondary" onClick={() => exportToExcel(filtered)}>
            <Download size={19} />
            تصدير ملف إكسل
          </button>
        </div>
        <div className="filters">
          <Select label="الباحث" value={filters.researcher} options={allResearchers} emptyLabel="كل الباحثين" onChange={(value) => setFilters({ ...filters, researcher: value })} />
          <Select label="البلد" value={filters.country} options={countryOptions} emptyLabel="كل البلدان" onChange={(value) => setFilters({ ...filters, country: value })} />
          <Input label="من تاريخ" type="date" value={filters.fromDate} onChange={(value) => setFilters({ ...filters, fromDate: value })} />
          <Input label="إلى تاريخ" type="date" value={filters.toDate} onChange={(value) => setFilters({ ...filters, toDate: value })} />
          <Select label="حالة التخرج" value={filters.graduation} options={graduationStatuses} emptyLabel="كل الحالات" onChange={(value) => setFilters({ ...filters, graduation: value })} />
        </div>
      </section>

      <section className="metrics-grid">
        <Metric title="عدد الأسر" value={analytics.total} />
        <Metric title="نسبة التخرج" value={`${analytics.graduationRate}%`} />
        <Metric title="نسبة التحسن الكبير" value={`${analytics.majorImprovementRate}%`} />
        <Metric title="نسبة الحالات الضعيفة" value={`${analytics.weakRate}%`} />
        <Metric title="متوسط المشروع" value={analytics.projectAverage.toFixed(2)} />
      </section>

      <section className="charts-grid">
        <div className="card">
          <h3>توزيع حالة التخرج</h3>
          <PieChart data={analytics.graduationDistribution} />
        </div>
        <div className="card">
          <h3>متوسط التحسن لكل مجال</h3>
          <BarChart data={analytics.fieldAverages} />
        </div>
        <div className="card">
          <h3>مقارنة التحسن بين البلدان</h3>
          <CountryComparisonChart data={analytics.countryStats} />
        </div>
        <div className="card">
          <h3>إحصائيات حسب البلد</h3>
          <CountryStatsTable data={analytics.countryStats} />
        </div>
      </section>

      <section className="insights-grid">
        <InsightCard title="أفضل المجالات تحسنًا" items={analytics.bestFields} />
        <InsightCard title="أضعف المجالات" items={analytics.weakFields} />
        <FamilyList title="أسر تحتاج تدخل" records={analytics.needsSupport} onOpen={onOpen} />
        <FamilyList title="أسر ناجحة" records={analytics.successFamilies} onOpen={onOpen} />
      </section>

      {records.length === 0 && (
        <section className="empty-state card">
          <h2>لا توجد حالات محفوظة بعد</h2>
          <p>ابدأ بإضافة أول حالة حتى تظهر المؤشرات والتحليلات هنا.</p>
          <button className="primary" onClick={onGoRecords}>
            عرض الحالات
          </button>
        </section>
      )}
    </div>
  );
}

function RecordsView({ records, onNew, onEdit, onDelete, onOpen }) {
  const [query, setQuery] = useState('');
  const visibleRecords = records.filter((record) =>
    [record.householdHead, record.researcherName, record.country, record.graduationStatus].join(' ').includes(query)
  );

  return (
    <section className="card records-card">
      <div className="card-title">
        <div>
          <h2>سجل الحالات</h2>
          <p>كل أسرة محفوظة كسجل مستقل.</p>
        </div>
        <button className="primary" onClick={onNew}>
          <Plus size={19} />
          إضافة حالة جديدة
        </button>
      </div>
      <label className="search-box">
        <Search size={20} />
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ابحث باسم الأسرة أو الباحث أو البلد أو حالة التخرج" />
      </label>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>اسم رب الأسرة</th>
              <th>الباحث</th>
              <th>البلد</th>
              <th>تاريخ الزيارة</th>
              <th>حالة التخرج</th>
              <th>متوسط الأسرة</th>
              <th>إجراءات</th>
            </tr>
          </thead>
          <tbody>
            {visibleRecords.map((record) => (
              <tr key={record.id}>
                <td>{record.householdHead || 'غير مسجل'}</td>
                <td>{record.researcherName || 'غير مسجل'}</td>
                <td>{record.country || 'غير مسجل'}</td>
                <td>{formatDate(record.visitDate)}</td>
                <td><span className="status-pill">{record.graduationStatus || 'غير محدد'}</span></td>
                <td>{familyAverage(record).toFixed(2)}</td>
                <td className="actions-cell">
                  <button title="عرض التفاصيل" onClick={() => onOpen(record)}><Eye size={18} /></button>
                  <button title="تعديل" onClick={() => onEdit(record)}><Edit3 size={18} /></button>
                  <button title="حذف" onClick={() => onDelete(record.id)}><Trash2 size={18} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {visibleRecords.length === 0 && <p className="muted">لا توجد نتائج مطابقة.</p>}
    </section>
  );
}

function RecordDetails({ record, onClose, onEdit, onDelete }) {
  return (
    <aside className="drawer" role="dialog" aria-modal="true" aria-label="تفاصيل الحالة">
      <div className="drawer-panel">
        <div className="drawer-head">
          <div>
            <p className="eyebrow">تفاصيل الحالة</p>
            <h2>{record.householdHead || 'أسرة غير مسجلة'}</h2>
          </div>
          <button className="ghost" onClick={onClose}><X size={21} /></button>
        </div>
        <div className="drawer-actions">
          <button className="secondary" onClick={() => printFamilyReport(record)}>
            <Printer size={18} />
            طباعة التقرير
          </button>
          <button className="secondary" onClick={() => onEdit(record)}>
            <Edit3 size={18} />
            تعديل
          </button>
          <button className="danger" onClick={() => onDelete(record.id)}>
            <Trash2 size={18} />
            حذف
          </button>
        </div>
        <DetailSection title="البيانات الأساسية" rows={[
          ['تاريخ الزيارة', formatDate(record.visitDate)],
          ['اسم الباحث', record.researcherName],
          ['البلد', record.country],
          ['حالة التخرج', record.graduationStatus],
          ['متوسط الأسرة', familyAverage(record).toFixed(2)]
        ]} />
        <DetailSection title="مراجعة الرحلة" rows={[
          ['تحقق الأهداف', record.goalsAchievement],
          ['أمثلة للتغيير', record.changeExamples],
          ['المؤشرات الحمراء سابقًا', record.previousRedIndicators],
          ['تحول المؤشرات', record.redIndicatorsChanged]
        ]} />
        <DetailSection title="قياس التغيير" rows={improvementFields.map((field) => [field, record.improvements?.[field]])} />
        <DetailSection title="الاستدامة والتقييم" rows={[
          ['خطة المستقبل', record.futurePlan],
          ['مواجهة أزمة مالية', record.financialCrisis],
          ['نصيحة لأسر جديدة', record.adviceForFamilies],
          ['الانطباع العام', record.supervisorImpression],
          ['التبرير', record.graduationJustification]
        ]} />
      </div>
    </aside>
  );
}

function Input({ label, value, onChange, placeholder = '', type = 'text', required = false }) {
  return (
    <label className="field">
      <span>{label}{required && <b> *</b>}</span>
      <input type={type} value={value || ''} placeholder={placeholder} required={required} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function Textarea({ label, value, onChange, placeholder = '' }) {
  return (
    <label className="field">
      <span>{label}</span>
      <textarea value={value || ''} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function Select({ label, value, options, emptyLabel, onChange, required = false }) {
  return (
    <label className="field">
      <span>{label}{required && <b> *</b>}</span>
      <select value={value || ''} required={required} onChange={(event) => onChange(event.target.value)}>
        <option value="">{emptyLabel}</option>
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    </label>
  );
}

function RadioGroup({ label, value, options, onChange, compact = false }) {
  return (
    <fieldset className={`radio-group ${compact ? 'compact' : ''}`}>
      <legend>{label}</legend>
      <div>
        {options.map((option) => (
          <label key={option} className={value === option ? 'selected' : ''}>
            <input type="radio" name={label} value={option} checked={value === option} onChange={() => onChange(option)} />
            <span>{option}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Metric({ title, value }) {
  return (
    <div className="metric card">
      <span>{title}</span>
      <strong>{value}</strong>
    </div>
  );
}

function InsightCard({ title, items }) {
  return (
    <div className="card insight-card">
      <h3>{title}</h3>
      {items.length ? items.map((item) => <p key={item.label}>{item.label}: <strong>{item.value.toFixed(2)}</strong></p>) : <p className="muted">لا توجد بيانات كافية.</p>}
    </div>
  );
}

function FamilyList({ title, records, onOpen }) {
  return (
    <div className="card insight-card">
      <h3>{title}</h3>
      {records.length ? records.slice(0, 5).map((record) => (
        <button key={record.id} className="family-link" onClick={() => onOpen(record)}>
          <FileText size={17} />
          <span>{record.householdHead || 'أسرة غير مسجلة'}</span>
          <b>{familyAverage(record).toFixed(2)}</b>
        </button>
      )) : <p className="muted">لا توجد حالات حاليًا.</p>}
    </div>
  );
}

function DetailSection({ title, rows }) {
  return (
    <section className="detail-section">
      <h3>{title}</h3>
      {rows.map(([label, value]) => (
        <div key={label}>
          <span>{label}</span>
          <p>{value || 'غير مسجل'}</p>
        </div>
      ))}
    </section>
  );
}

function PieChart({ data }) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  let current = 0;
  const colors = ['#11806a', '#d89922', '#c8463f'];
  return (
    <div className="pie-layout">
      <svg viewBox="0 0 42 42" className="pie-chart" aria-label="رسم دائري">
        <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#e6e9ef" strokeWidth="8" />
        {total > 0 && data.map((item, index) => {
          const value = (item.value / total) * 100;
          const segment = (
            <circle
              key={item.label}
              cx="21"
              cy="21"
              r="15.915"
              fill="transparent"
              stroke={colors[index]}
              strokeWidth="8"
              strokeDasharray={`${value} ${100 - value}`}
              strokeDashoffset={25 - current}
            />
          );
          current += value;
          return segment;
        })}
      </svg>
      <div className="legend">
        {data.map((item, index) => (
          <span key={item.label}><i style={{ background: colors[index] }} />{item.label}: {item.value}</span>
        ))}
      </div>
    </div>
  );
}

function BarChart({ data }) {
  const max = 3;
  return (
    <div className="bar-chart">
      {data.map((item) => (
        <div className="bar-row" key={item.label}>
          <span>{item.label}</span>
          <div><i style={{ width: `${(item.value / max) * 100}%` }} /></div>
          <b>{item.value.toFixed(2)}</b>
        </div>
      ))}
    </div>
  );
}

function CountryComparisonChart({ data }) {
  const visibleData = data.filter((item) => item.count > 0);
  if (!visibleData.length) {
    return <p className="muted">لا توجد بيانات كافية للمقارنة.</p>;
  }

  return (
    <div className="bar-chart country-chart">
      {visibleData.map((item) => (
        <div className="bar-row" key={item.country}>
          <span>{item.country}</span>
          <div><i style={{ width: `${(item.average / 3) * 100}%` }} /></div>
          <b>{item.average.toFixed(2)}</b>
        </div>
      ))}
    </div>
  );
}

function CountryStatsTable({ data }) {
  const visibleData = data.filter((item) => item.count > 0);
  if (!visibleData.length) {
    return <p className="muted">لا توجد حالات محفوظة حسب البلد حتى الآن.</p>;
  }

  return (
    <div className="country-stats">
      {visibleData.map((item) => (
        <div key={item.country}>
          <span>{item.country}</span>
          <strong>{item.count}</strong>
          <em>{item.successRate}% تخرج ناجح</em>
        </div>
      ))}
    </div>
  );
}

function useFilteredRecords(records, filters) {
  return useMemo(() => records.filter((record) => {
    const afterFrom = !filters.fromDate || record.visitDate >= filters.fromDate;
    const beforeTo = !filters.toDate || record.visitDate <= filters.toDate;
    const sameResearcher = !filters.researcher || record.researcherName === filters.researcher;
    const sameCountry = !filters.country || record.country === filters.country;
    const sameGraduation = !filters.graduation || record.graduationStatus === filters.graduation;
    return afterFrom && beforeTo && sameResearcher && sameCountry && sameGraduation;
  }), [records, filters]);
}

function useAnalytics(records) {
  return useMemo(() => {
    const total = records.length;
    const successful = records.filter((record) => record.graduationStatus === 'تخرج ناجح').length;
    const familiesAverage = records.map((record) => ({ record, average: familyAverage(record) }));
    const projectAverage = total ? familiesAverage.reduce((sum, item) => sum + item.average, 0) / total : 0;
    const allScores = records.flatMap((record) => Object.values(record.improvements || {}).map((value) => scoreMap[value]).filter((value) => value !== undefined));
    const majorScores = allScores.filter((value) => value === 3).length;

    const fieldAverages = improvementFields.map((field) => {
      const values = records.map((record) => scoreMap[record.improvements?.[field]]).filter((value) => value !== undefined);
      return { label: field, value: values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0 };
    });

    const orderedFields = [...fieldAverages].sort((a, b) => b.value - a.value);
    const countryStats = countryOptions.map((country) => {
      const countryRecords = records.filter((record) => record.country === country);
      const countrySuccessful = countryRecords.filter((record) => record.graduationStatus === 'تخرج ناجح').length;
      const countryAverages = countryRecords.map((record) => familyAverage(record));
      const average = countryAverages.length
        ? countryAverages.reduce((sum, value) => sum + value, 0) / countryAverages.length
        : 0;
      return {
        country,
        count: countryRecords.length,
        successRate: countryRecords.length ? Math.round((countrySuccessful / countryRecords.length) * 100) : 0,
        average
      };
    });
    const needsSupport = familiesAverage.filter((item) => item.average < 1.5 || item.record.graduationStatus === 'لم ينجح').sort((a, b) => a.average - b.average).map((item) => item.record);
    const successFamilies = familiesAverage.filter((item) => item.average >= 2.5 || item.record.graduationStatus === 'تخرج ناجح').sort((a, b) => b.average - a.average).map((item) => item.record);

    return {
      total,
      graduationRate: total ? Math.round((successful / total) * 100) : 0,
      majorImprovementRate: allScores.length ? Math.round((majorScores / allScores.length) * 100) : 0,
      weakRate: total ? Math.round((needsSupport.length / total) * 100) : 0,
      projectAverage,
      graduationDistribution: graduationStatuses.map((status) => ({ label: status, value: records.filter((record) => record.graduationStatus === status).length })),
      fieldAverages,
      countryStats,
      bestFields: orderedFields.slice(0, 3),
      weakFields: orderedFields.slice(-3).reverse(),
      needsSupport,
      successFamilies
    };
  }, [records]);
}

function familyAverage(record) {
  const values = Object.values(record.improvements || {}).map((value) => scoreMap[value]).filter((value) => value !== undefined);
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
}

function formatDate(value) {
  if (!value) return 'غير مسجل';
  return new Intl.DateTimeFormat('ar-EG').format(new Date(value));
}

function exportToExcel(records) {
  const headers = ['اسم رب الأسرة', 'اسم الباحث', 'البلد', 'تاريخ الزيارة', 'حالة التخرج', 'متوسط الأسرة', ...improvementFields];
  const rows = records.map((record) => [
    record.householdHead,
    record.researcherName,
    record.country,
    record.visitDate,
    record.graduationStatus,
    familyAverage(record).toFixed(2),
    ...improvementFields.map((field) => record.improvements?.[field] || '')
  ]);
  const csv = [headers, ...rows].map((row) => row.map((cell) => `"${String(cell || '').replaceAll('"', '""')}"`).join(',')).join('\n');
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'تقرير-فلورش.csv';
  link.click();
  URL.revokeObjectURL(link.href);
}

function printFamilyReport(record) {
  const rows = [
    ['اسم رب الأسرة', record.householdHead],
    ['اسم الباحث', record.researcherName],
    ['البلد', record.country],
    ['تاريخ الزيارة', formatDate(record.visitDate)],
    ['حالة التخرج', record.graduationStatus],
    ['متوسط الأسرة', familyAverage(record).toFixed(2)],
    ...improvementFields.map((field) => [field, record.improvements?.[field]])
  ];
  const report = window.open('', '_blank');
  report.document.write(`
    <html lang="ar" dir="rtl">
      <head>
        <title>تقرير أسرة</title>
        <style>
          body{font-family:Arial,Tahoma,sans-serif;direction:rtl;padding:24px;color:#17202a}
          h1{font-size:24px} table{width:100%;border-collapse:collapse;margin-top:20px}
          td,th{border:1px solid #ccd3dd;padding:12px;text-align:right;vertical-align:top}
          th{background:#f1f4f8}
        </style>
      </head>
      <body>
        <h1>تقرير تقييم أسرة</h1>
        <table>${rows.map(([label, value]) => `<tr><th>${label}</th><td>${value || 'غير مسجل'}</td></tr>`).join('')}</table>
      </body>
    </html>
  `);
  report.document.close();
  report.print();
}

export default App;
