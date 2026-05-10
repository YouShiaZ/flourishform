import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Download,
  Edit3,
  Eye,
  FileText,
  FileSpreadsheet,
  Link2,
  Plus,
  Printer,
  Search,
  Trash2,
  Upload,
  X
} from 'lucide-react';

const STORAGE_KEY = 'flourish-evaluation-records';
const BASELINE_STORAGE_KEY = 'flourish-baseline-data';
const COMPARISON_STORAGE_KEY = 'flourish-comparison-results';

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

const baselineFieldLabels = {
  income: 'الدخل',
  housing: 'السكن',
  foodSecurity: 'الأمن الغذائي',
  education: 'التعليم',
  health: 'الصحة',
  selfConfidence: 'الثقة بالنفس',
  relationships: 'العلاقات',
  womenDecision: 'اتخاذ القرار'
};

const baselineFieldToImprovement = {
  income: 'الدخل',
  housing: 'السكن',
  foodSecurity: 'الأمن الغذائي',
  education: 'التعليم',
  health: 'الصحة',
  selfConfidence: 'الثقة بالنفس',
  relationships: 'العلاقات',
  womenDecision: 'اتخاذ القرار'
};

const baselineHeaders = {
  familyName: ['اسم رب الأسرة', 'اسم رب الاسرة', 'اسم الأسرة', 'اسم الاسرة', 'رب الأسرة', 'family_name', 'family name'],
  country: ['البلد', 'القرية', 'country', 'village'],
  familyId: ['رقم الأسرة أو ID', 'رقم الأسرة', 'رقم الاسرة', 'id', 'ID', 'family_id'],
  income: ['الدخل قبل المشروع', 'الدخل', 'income'],
  housing: ['حالة السكن', 'السكن', 'housing'],
  foodSecurity: ['الأمن الغذائي', 'الامن الغذائي', 'food security'],
  education: ['التعليم', 'education'],
  health: ['الرعاية الصحية', 'الصحة', 'health'],
  selfConfidence: ['الثقة بالنفس', 'confidence'],
  relationships: ['العلاقات الاجتماعية', 'العلاقات', 'relationships'],
  womenDecision: ['وضع المرأة في اتخاذ القرار', 'اتخاذ القرار', 'women decision']
};

const emptyRecord = {
  visitDate: new Date().toISOString().slice(0, 10),
  familyId: '',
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
  const [baselineRecords, setBaselineRecords] = useState([]);
  const [comparisonResults, setComparisonResults] = useState([]);
  const [view, setView] = useState('dashboard');
  const [editingId, setEditingId] = useState(null);
  const [selectedRecord, setSelectedRecord] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      setRecords(JSON.parse(saved));
    }
    const savedBaseline = localStorage.getItem(BASELINE_STORAGE_KEY);
    if (savedBaseline) {
      setBaselineRecords(JSON.parse(savedBaseline));
    }
    const savedComparisons = localStorage.getItem(COMPARISON_STORAGE_KEY);
    if (savedComparisons) {
      setComparisonResults(JSON.parse(savedComparisons));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  }, [records]);

  useEffect(() => {
    localStorage.setItem(BASELINE_STORAGE_KEY, JSON.stringify(baselineRecords));
  }, [baselineRecords]);

  useEffect(() => {
    localStorage.setItem(COMPARISON_STORAGE_KEY, JSON.stringify(comparisonResults));
  }, [comparisonResults]);

  function saveRecord(record) {
    const recordId = editingId || crypto.randomUUID();
    const comparisonResult = buildComparisonResult({ ...record, id: recordId }, baselineRecords);
    const nextRecord = {
      ...record,
      id: recordId,
      baselineId: comparisonResult?.baseline_id || '',
      comparisonResult,
      updatedAt: new Date().toISOString()
    };

    if (editingId) {
      setRecords((current) =>
        current.map((item) =>
          item.id === editingId ? nextRecord : item
        )
      );
    } else {
      setRecords((current) => [
        { ...nextRecord, createdAt: new Date().toISOString() },
        ...current
      ]);
    }
    setComparisonResults((current) => upsertComparisonResult(current, comparisonResult));
    setEditingId(null);
    setView('records');
  }

  function importBaseline(recordsToImport) {
    const importedAt = new Date().toISOString();
    setBaselineRecords((current) => {
      const existingKeys = new Set(current.map((item) => baselineKey(item)));
      const cleanRecords = recordsToImport
        .filter((item) => !existingKeys.has(baselineKey(item)))
        .map((item) => ({ ...item, importedAt }));
      return [...cleanRecords, ...current];
    });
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
          <button className={view === 'baseline' ? 'active' : ''} onClick={() => setView('baseline')}>
            <Upload size={19} />
            رفع البيانات الأساسية
          </button>
          <button className="primary" onClick={startNewRecord}>
            <Plus size={20} />
            إضافة حالة جديدة
          </button>
        </nav>
      </header>

      {view === 'dashboard' && <Dashboard records={records} baselineRecords={baselineRecords} comparisonResults={comparisonResults} onOpen={setSelectedRecord} onGoRecords={() => setView('records')} />}
      {view === 'records' && (
        <RecordsView records={records} onNew={startNewRecord} onEdit={editRecord} onDelete={deleteRecord} onOpen={setSelectedRecord} />
      )}
      {view === 'baseline' && (
        <BaselineImportPage baselineRecords={baselineRecords} onImport={importBaseline} />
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
            <Input label="رقم الأسرة أو ID" value={record.familyId} onChange={(value) => update('familyId', value)} placeholder="اختياري للمطابقة مع البيانات الأساسية" />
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

function BaselineImportPage({ baselineRecords, onImport }) {
  const [previewRows, setPreviewRows] = useState([]);
  const [errors, setErrors] = useState([]);
  const [fileName, setFileName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [importMessage, setImportMessage] = useState('');

  async function handleFile(file) {
    if (!file) return;
    setFileName(file.name);
    setErrors([]);
    setImportMessage('');
    setIsLoading(true);
    setProgress(20);

    try {
      const rows = await readSpreadsheetFile(file);
      setProgress(65);
      const parsed = parseBaselineRows(rows, baselineRecords);
      setPreviewRows(parsed.records);
      setErrors(parsed.errors);
      setProgress(100);
    } catch (error) {
      setPreviewRows([]);
      setErrors([error.message || 'تعذر قراءة الملف. تأكد من أن الملف بصيغة Excel أو CSV.']);
      setProgress(0);
    } finally {
      setIsLoading(false);
    }
  }

  function importPreview() {
    if (!previewRows.length || errors.length) return;
    onImport(previewRows);
    setImportMessage(`تم استيراد ${previewRows.length} سجل بنجاح.`);
    setPreviewRows([]);
    setFileName('');
    setProgress(0);
  }

  return (
    <div className="baseline-page">
      <section className="card">
        <div className="card-title">
          <div>
            <p className="eyebrow">Baseline Data</p>
            <h2>رفع البيانات الأساسية</h2>
            <p>ارفع ملف Excel أو CSV لمعاينة بيانات الأسر قبل المشروع وربطها تلقائيًا بالتقييمات الجديدة.</p>
          </div>
          <button className="secondary" onClick={() => exportBaselineTemplate()}>
            <Download size={19} />
            تحميل قالب Excel
          </button>
        </div>

        <label
          className="upload-zone"
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            handleFile(event.dataTransfer.files?.[0]);
          }}
        >
          <input
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={(event) => handleFile(event.target.files?.[0])}
          />
          <FileSpreadsheet size={42} />
          <strong>اسحب ملف Excel هنا أو اضغط للاختيار</strong>
          <span>الصيغ المدعومة: .xlsx / .xls / .csv</span>
        </label>

        {(isLoading || progress > 0) && (
          <div className="progress-wrap" aria-label="تقدم رفع الملف">
            <div style={{ width: `${progress}%` }} />
          </div>
        )}

        {fileName && <p className="muted">الملف المختار: {fileName}</p>}
      </section>

      {errors.length > 0 && (
        <section className="card validation-card">
          <h3><AlertTriangle size={20} /> ملاحظات التحقق</h3>
          {errors.map((error) => <p key={error}>{error}</p>)}
        </section>
      )}

      {importMessage && (
        <section className="card success-card">
          <h3><CheckCircle2 size={20} /> تم الحفظ</h3>
          <p>{importMessage}</p>
        </section>
      )}

      <section className="card">
        <div className="card-title">
          <div>
            <h3>معاينة البيانات قبل الحفظ</h3>
            <p>لن يتم حفظ البيانات إلا بعد مراجعة المعاينة والضغط على زر الاستيراد.</p>
          </div>
          <button className="primary" onClick={importPreview} disabled={!previewRows.length || errors.length > 0}>
            <Upload size={19} />
            استيراد البيانات
          </button>
        </div>
        <BaselinePreviewTable rows={previewRows} />
      </section>

      <section className="card">
        <div className="card-title">
          <div>
            <h3>البيانات الأساسية المحفوظة</h3>
            <p>إجمالي السجلات المحفوظة: {baselineRecords.length}</p>
          </div>
          <button className="secondary" onClick={() => exportBaselineData(baselineRecords)} disabled={!baselineRecords.length}>
            <Download size={19} />
            تصدير البيانات الأساسية
          </button>
        </div>
        <BaselinePreviewTable rows={baselineRecords.slice(0, 30)} />
      </section>
    </div>
  );
}

function Dashboard({ records, baselineRecords, comparisonResults, onOpen, onGoRecords }) {
  const [filters, setFilters] = useState({ researcher: '', country: '', fromDate: '', toDate: '', graduation: '' });
  const filtered = useFilteredRecords(records, filters);
  const analytics = useAnalytics(filtered, baselineRecords, comparisonResults);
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

      <section className="card impact-section">
        <div className="card-title">
          <div>
            <p className="eyebrow">Baseline vs Endline</p>
            <h2>تحليل الأثر</h2>
            <p>مقارنة الوضع قبل المشروع مع التقييم الحالي للأسر المرتبطة ببيانات أساسية.</p>
          </div>
          <div className="report-actions">
            <button className="secondary" onClick={() => exportImpactExcel(analytics)}>
              <Download size={19} />
              تصدير نتائج الأثر
            </button>
            <button className="secondary" onClick={() => printProjectImpactReport(analytics)}>
              <Printer size={19} />
              تقرير المشروع
            </button>
          </div>
        </div>
        <section className="metrics-grid impact-metrics">
          <Metric title="أسر مرتبطة بالبيانات الأساسية" value={analytics.impact.linkedCount} />
          <Metric title="متوسط التحسن العام" value={`${analytics.impact.averageImprovement}%`} />
          <Metric title="أعلى بلد في التحسن" value={analytics.impact.bestCountry || 'لا يوجد'} />
          <Metric title="أقل بلد في التحسن" value={analytics.impact.weakestCountry || 'لا يوجد'} />
          <Metric title="أسر متعثرة" value={analytics.impact.strugglingCount} />
          <Metric title="أسر ناجحة" value={analytics.impact.successCount} />
        </section>
        <section className="charts-grid">
          <div className="inner-panel">
            <h3>قبل / بعد حسب المؤشر</h3>
            <BeforeAfterChart data={analytics.impact.beforeAfterFields} />
          </div>
          <div className="inner-panel">
            <h3>مقارنة الأثر بين القرى</h3>
            <ImpactCountryChart data={analytics.impact.countryImpact} />
          </div>
        </section>
        <section className="insights-grid">
          <InsightList title="تحليلات ذكية" items={analytics.impact.smartInsights} />
          <ComparisonFamilies title="الأسر المرتبطة ببيانات Baseline" items={analytics.impact.comparisons} onOpen={onOpen} />
        </section>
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
          <button className="secondary" onClick={() => printFamilyImpactReport(record)} disabled={!record.comparisonResult}>
            <Link2 size={18} />
            تقرير الأثر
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
        {record.comparisonResult && (
          <DetailSection title="مقارنة البيانات الأساسية" rows={[
            ['حالة الربط', 'مرتبط ببيانات أساسية'],
            ['نسبة التحسن العامة', `${record.comparisonResult.improvement_score}%`],
            ['تصنيف الحالة', record.comparisonResult.success_level],
            ['أقوى المجالات', record.comparisonResult.insights?.bestFields?.join('، ')],
            ['أضعف المجالات', record.comparisonResult.insights?.weakFields?.join('، ')]
          ]} />
        )}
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

function BaselinePreviewTable({ rows }) {
  if (!rows.length) {
    return <p className="muted">لا توجد بيانات للمعاينة حاليًا.</p>;
  }

  return (
    <div className="table-wrap preview-table">
      <table>
        <thead>
          <tr>
            <th>رقم الأسرة أو ID</th>
            <th>اسم رب الأسرة</th>
            <th>البلد</th>
            {Object.values(baselineFieldLabels).map((label) => <th key={label}>{label}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id || baselineKey(row)}>
              <td>{row.familyId || 'غير مسجل'}</td>
              <td>{row.familyName || 'غير مسجل'}</td>
              <td>{row.country || 'غير مسجل'}</td>
              {Object.keys(baselineFieldLabels).map((field) => (
                <td key={field}>{row.baselineValues?.[field]?.raw || 'غير مسجل'}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function BeforeAfterChart({ data }) {
  const visibleData = data.filter((item) => item.before > 0 || item.after > 0);
  if (!visibleData.length) {
    return <p className="muted">لا توجد بيانات مرتبطة كافية لعرض مقارنة قبل وبعد.</p>;
  }

  return (
    <div className="before-after-chart">
      {visibleData.map((item) => (
        <div className="before-after-row" key={item.label}>
          <span>{item.label}</span>
          <div>
            <i className="before" style={{ width: `${(item.before / 3) * 100}%` }} />
            <i className="after" style={{ width: `${(item.after / 3) * 100}%` }} />
          </div>
          <b>{item.deltaPercent}%</b>
        </div>
      ))}
      <div className="chart-key">
        <span><i className="before" /> قبل المشروع</span>
        <span><i className="after" /> التقييم الحالي</span>
      </div>
    </div>
  );
}

function ImpactCountryChart({ data }) {
  const visibleData = data.filter((item) => item.count > 0);
  if (!visibleData.length) {
    return <p className="muted">لا توجد قرى مرتبطة ببيانات أساسية حتى الآن.</p>;
  }

  return (
    <div className="bar-chart country-chart">
      {visibleData.map((item) => (
        <div className="bar-row" key={item.country}>
          <span>{item.country}</span>
          <div><i style={{ width: `${Math.max(0, item.averageImprovement)}%` }} /></div>
          <b>{item.averageImprovement}%</b>
        </div>
      ))}
    </div>
  );
}

function InsightList({ title, items }) {
  return (
    <div className="inner-panel insight-card">
      <h3>{title}</h3>
      {items.length ? items.map((item) => <p key={item}>{item}</p>) : <p className="muted">لا توجد بيانات كافية للتحليل الذكي.</p>}
    </div>
  );
}

function ComparisonFamilies({ title, items, onOpen }) {
  return (
    <div className="inner-panel insight-card">
      <h3>{title}</h3>
      {items.length ? items.slice(0, 6).map((item) => (
        <button key={item.response_id} className="family-link" onClick={() => onOpen(item.record)}>
          <Link2 size={17} />
          <span>{item.record.householdHead || 'أسرة غير مسجلة'}</span>
          <b>{item.improvement_score}%</b>
        </button>
      )) : <p className="muted">لا توجد استمارات مرتبطة حاليًا.</p>}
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

function useAnalytics(records, baselineRecords = [], comparisonResults = []) {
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
    const impact = buildImpactAnalytics(records, baselineRecords, comparisonResults);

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
      successFamilies,
      impact
    };
  }, [records, baselineRecords, comparisonResults]);
}

async function readSpreadsheetFile(file) {
  const extension = file.name.split('.').pop()?.toLowerCase();
  if (!['xlsx', 'xls', 'csv'].includes(extension)) {
    throw new Error('صيغة الملف غير مدعومة. يرجى رفع ملف Excel أو CSV فقط.');
  }

  if (extension === 'csv') {
    return parseCsvText(await file.text());
  }

  const readXlsxFile = (await import('read-excel-file/browser')).default;
  const rows = await readXlsxFile(file);
  return rowsToObjects(rows);
}

function rowsToObjects(rows) {
  if (!rows.length) return [];
  const headers = rows[0].map((header) => String(header || '').trim());
  return rows.slice(1).filter((row) => row.some((cell) => String(cell || '').trim())).map((row) => {
    const item = {};
    headers.forEach((header, index) => {
      item[header] = row[index] ?? '';
    });
    return item;
  });
}

function parseCsvText(text) {
  const rows = text
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .filter((line) => line.trim())
    .map(parseCsvLine);
  return rowsToObjects(rows);
}

function parseCsvLine(line) {
  const values = [];
  let current = '';
  let inQuotes = false;
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    const next = line[index + 1];
    if (char === '"' && inQuotes && next === '"') {
      current += '"';
      index += 1;
    } else if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      values.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  values.push(current.trim());
  return values;
}

function parseBaselineRows(rows, existingRows) {
  const errors = [];
  const records = [];
  const seenKeys = new Set(existingRows.map((row) => baselineKey(row)));

  rows.forEach((row, index) => {
    const normalized = normalizeBaselineRow(row);
    const rowNumber = index + 2;

    if (!normalized.familyName) {
      errors.push(`الصف ${rowNumber}: اسم رب الأسرة مطلوب.`);
    }
    if (!normalized.country) {
      errors.push(`الصف ${rowNumber}: البلد مطلوب.`);
    }

    const key = baselineKey(normalized);
    if (key && seenKeys.has(key)) {
      errors.push(`الصف ${rowNumber}: هذا السجل موجود مسبقًا ولن يتم استيراده مرة أخرى.`);
    }

    seenKeys.add(key);
    records.push({
      id: normalized.familyId || crypto.randomUUID(),
      familyId: normalized.familyId,
      familyName: normalized.familyName,
      country: normalized.country,
      baselineValues: normalized.baselineValues,
      raw: row
    });
  });

  return { records: errors.length ? [] : records, errors };
}

function normalizeBaselineRow(row) {
  const pick = (field) => {
    const aliases = baselineHeaders[field] || [];
    const foundKey = Object.keys(row).find((key) => aliases.some((alias) => normalizeText(alias) === normalizeText(key)));
    return foundKey ? String(row[foundKey]).trim() : '';
  };

  const baselineValues = Object.fromEntries(Object.keys(baselineFieldLabels).map((field) => {
    const raw = pick(field);
    return [field, { raw, score: baselineValueToScore(raw) }];
  }));

  return {
    familyId: pick('familyId'),
    familyName: pick('familyName'),
    country: normalizeCountry(pick('country')),
    baselineValues
  };
}

function normalizeCountry(value) {
  const normalized = normalizeText(value);
  return countryOptions.find((country) => normalizeText(country) === normalized) || value;
}

function baselineValueToScore(value) {
  const numeric = Number(value);
  if (Number.isFinite(numeric)) {
    if (numeric > 3) return Math.max(0, Math.min(3, numeric / 100 * 3));
    return Math.max(0, Math.min(3, numeric));
  }

  const text = normalizeText(value);
  if (!text) return undefined;
  if (/(ممتاز|جيد جدا|مرتفع|امن|مستقر|قوي|نعم|منتظم)/.test(text)) return 3;
  if (/(جيد|متوسط|مقبول|جزئي|احيانا)/.test(text)) return 2;
  if (/(ضعيف|منخفض|غير كاف|قليل|لا يوجد تحسن)/.test(text)) return 1;
  if (/(سيئ|اسوا|اسوأ|لا|معدوم|خطر|حرج)/.test(text)) return 0;
  return 1.5;
}

function buildComparisonResult(record, baselineRecords) {
  const baseline = matchBaselineRecord(record, baselineRecords);
  if (!baseline) return null;

  const fieldComparisons = Object.entries(baselineFieldToImprovement).map(([baselineField, improvementField]) => {
    const before = baseline.baselineValues?.[baselineField]?.score;
    const after = scoreMap[record.improvements?.[improvementField]];
    const delta = before !== undefined && after !== undefined ? after - before : undefined;
    return {
      field: baselineFieldLabels[baselineField],
      before,
      after,
      delta,
      improvementPercent: delta === undefined ? 0 : Math.round((delta / 3) * 100)
    };
  });

  const comparable = fieldComparisons.filter((item) => item.delta !== undefined);
  const averageDelta = comparable.length ? comparable.reduce((sum, item) => sum + item.delta, 0) / comparable.length : 0;
  const improvementScore = Math.round((averageDelta / 3) * 100);
  const ordered = [...comparable].sort((a, b) => b.delta - a.delta);
  const declining = comparable.filter((item) => item.delta < 0).map((item) => item.field);

  return {
    response_id: record.id,
    baseline_id: baseline.id,
    improvement_score: improvementScore,
    success_level: classifyImprovement(improvementScore),
    fieldComparisons,
    insights: {
      bestFields: ordered.filter((item) => item.delta > 0).slice(0, 3).map((item) => item.field),
      weakFields: ordered.slice(-3).map((item) => item.field).reverse(),
      decliningFields: declining
    },
    createdAt: new Date().toISOString()
  };
}

function matchBaselineRecord(record, baselineRecords) {
  if (record.familyId) {
    const byId = baselineRecords.find((baseline) => normalizeText(baseline.familyId) === normalizeText(record.familyId));
    if (byId) return byId;
  }

  return baselineRecords.find((baseline) =>
    normalizeText(baseline.familyName) === normalizeText(record.householdHead) &&
    normalizeText(baseline.country) === normalizeText(record.country)
  );
}

function classifyImprovement(score) {
  if (score >= 45) return 'تحسن كبير';
  if (score >= 25) return 'تحسن متوسط';
  if (score >= 5) return 'تحسن بسيط';
  if (score >= -5) return 'لم يتحسن';
  return 'تراجع';
}

function buildImpactAnalytics(records, baselineRecords, comparisonResults) {
  const comparisons = records
    .map((record) => record.comparisonResult || comparisonResults.find((item) => item.response_id === record.id) || buildComparisonResult(record, baselineRecords))
    .filter(Boolean)
    .map((comparison) => ({ ...comparison, record: records.find((record) => record.id === comparison.response_id) }));
  const linkedCount = comparisons.length;
  const averageImprovement = linkedCount ? Math.round(comparisons.reduce((sum, item) => sum + item.improvement_score, 0) / linkedCount) : 0;
  const successCount = comparisons.filter((item) => ['تحسن كبير', 'تحسن متوسط'].includes(item.success_level)).length;
  const strugglingCount = comparisons.filter((item) => ['لم يتحسن', 'تراجع'].includes(item.success_level)).length;

  const beforeAfterFields = Object.values(baselineFieldLabels).map((label) => {
    const values = comparisons.flatMap((comparison) => comparison.fieldComparisons.filter((item) => item.field === label));
    const before = values.length ? values.reduce((sum, item) => sum + (item.before || 0), 0) / values.length : 0;
    const after = values.length ? values.reduce((sum, item) => sum + (item.after || 0), 0) / values.length : 0;
    return { label, before, after, deltaPercent: Math.round(((after - before) / 3) * 100) };
  });

  const countryImpact = countryOptions.map((country) => {
    const countryComparisons = comparisons.filter((item) => item.record?.country === country);
    const average = countryComparisons.length
      ? Math.round(countryComparisons.reduce((sum, item) => sum + item.improvement_score, 0) / countryComparisons.length)
      : 0;
    return { country, count: countryComparisons.length, averageImprovement: average };
  });
  const orderedCountries = countryImpact.filter((item) => item.count > 0).sort((a, b) => b.averageImprovement - a.averageImprovement);

  return {
    linkedCount,
    averageImprovement,
    bestCountry: orderedCountries[0]?.country || '',
    weakestCountry: orderedCountries[orderedCountries.length - 1]?.country || '',
    strugglingCount,
    successCount,
    beforeAfterFields,
    countryImpact,
    comparisons,
    smartInsights: buildSmartInsights(comparisons, countryImpact)
  };
}

function buildSmartInsights(comparisons, countryImpact) {
  if (!comparisons.length) return [];
  const fieldDeltas = new Map();
  comparisons.forEach((comparison) => {
    comparison.fieldComparisons.forEach((field) => {
      const current = fieldDeltas.get(field.field) || [];
      current.push(field.delta || 0);
      fieldDeltas.set(field.field, current);
    });
  });
  const fieldAverages = [...fieldDeltas.entries()].map(([field, values]) => ({
    field,
    average: values.reduce((sum, value) => sum + value, 0) / values.length
  })).sort((a, b) => b.average - a.average);
  const needyCountries = countryImpact.filter((item) => item.count > 0).sort((a, b) => a.averageImprovement - b.averageImprovement);

  return [
    `أكثر نقطة إيجابية متكررة: ${fieldAverages[0]?.field || 'غير محدد'}.`,
    `أكثر مجال يحتاج تدخل: ${fieldAverages[fieldAverages.length - 1]?.field || 'غير محدد'}.`,
    `القرى الأكثر احتياجًا: ${needyCountries.slice(0, 3).map((item) => item.country).join('، ') || 'غير محدد'}.`,
    `أفضل النتائج المحققة: ${comparisons.filter((item) => item.success_level === 'تحسن كبير').length} أسرة وصلت إلى تحسن كبير.`,
    `الأسر المتعثرة: ${comparisons.filter((item) => item.success_level === 'تراجع' || item.success_level === 'لم يتحسن').length} أسرة تحتاج متابعة قريبة.`
  ];
}

function upsertComparisonResult(current, comparisonResult) {
  if (!comparisonResult) return current;
  const withoutOld = current.filter((item) => item.response_id !== comparisonResult.response_id);
  return [comparisonResult, ...withoutOld];
}

function baselineKey(row) {
  if (row.familyId) return `id:${normalizeText(row.familyId)}`;
  return `name:${normalizeText(row.familyName)}|country:${normalizeText(row.country)}`;
}

function normalizeText(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ');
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

function exportBaselineTemplate() {
  const headers = ['اسم رب الأسرة', 'البلد', 'رقم الأسرة أو ID', 'الدخل قبل المشروع', 'حالة السكن', 'الأمن الغذائي', 'التعليم', 'الرعاية الصحية', 'الثقة بالنفس', 'العلاقات الاجتماعية', 'وضع المرأة في اتخاذ القرار', 'أي مؤشرات أخرى مرتبطة بالمشروع'];
  downloadCsv('قالب-البيانات-الأساسية.csv', [headers]);
}

function exportBaselineData(records) {
  const headers = ['رقم الأسرة أو ID', 'اسم رب الأسرة', 'البلد', ...Object.values(baselineFieldLabels)];
  const rows = records.map((record) => [
    record.familyId,
    record.familyName,
    record.country,
    ...Object.keys(baselineFieldLabels).map((field) => record.baselineValues?.[field]?.raw || '')
  ]);
  downloadCsv('البيانات-الأساسية.csv', [headers, ...rows]);
}

function exportImpactExcel(analytics) {
  const headers = ['اسم رب الأسرة', 'البلد', 'نسبة التحسن', 'تصنيف الحالة', 'أقوى المجالات', 'أضعف المجالات', 'المجالات المتراجعة'];
  const rows = analytics.impact.comparisons.map((comparison) => [
    comparison.record?.householdHead,
    comparison.record?.country,
    `${comparison.improvement_score}%`,
    comparison.success_level,
    comparison.insights?.bestFields?.join('، '),
    comparison.insights?.weakFields?.join('، '),
    comparison.insights?.decliningFields?.join('، ')
  ]);
  downloadCsv('نتائج-تحليل-الأثر.csv', [headers, ...rows]);
}

function downloadCsv(fileName, rows) {
  const csv = rows.map((row) => row.map((cell) => `"${String(cell || '').replaceAll('"', '""')}"`).join(',')).join('\n');
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = fileName;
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

function printFamilyImpactReport(record) {
  if (!record.comparisonResult) return;
  const comparison = record.comparisonResult;
  const rows = [
    ['اسم رب الأسرة', record.householdHead],
    ['البلد', record.country],
    ['نسبة التحسن العامة', `${comparison.improvement_score}%`],
    ['تصنيف الحالة', comparison.success_level],
    ['ملاحظات المشرف', record.supervisorImpression],
    ['أقوى المجالات', comparison.insights?.bestFields?.join('، ')],
    ['أضعف المجالات', comparison.insights?.weakFields?.join('، ')],
    ['المجالات المتراجعة', comparison.insights?.decliningFields?.join('، ')]
  ];
  printRows('تقرير أثر الأسرة', rows, comparison.fieldComparisons);
}

function printProjectImpactReport(analytics) {
  const rows = [
    ['عدد الأسر المرتبطة ببيانات Baseline', analytics.impact.linkedCount],
    ['متوسط التحسن العام', `${analytics.impact.averageImprovement}%`],
    ['أعلى بلد في التحسن', analytics.impact.bestCountry],
    ['أقل بلد في التحسن', analytics.impact.weakestCountry],
    ['عدد الأسر المتعثرة', analytics.impact.strugglingCount],
    ['عدد الأسر الناجحة', analytics.impact.successCount],
    ['التوصيات', analytics.impact.smartInsights.join(' ')]
  ];
  printRows('تقرير المشروع العام', rows);
}

function printRows(title, rows, comparisons = []) {
  const report = window.open('', '_blank');
  const comparisonRows = comparisons.length
    ? `<h2>مقارنة المجالات</h2><table>${comparisons.map((item) => `<tr><th>${item.field}</th><td>قبل: ${formatScore(item.before)} - حاليًا: ${formatScore(item.after)} - التغير: ${item.improvementPercent}%</td></tr>`).join('')}</table>`
    : '';
  report.document.write(`
    <html lang="ar" dir="rtl">
      <head>
        <title>${title}</title>
        <style>
          body{font-family:Arial,Tahoma,sans-serif;direction:rtl;padding:24px;color:#17202a}
          h1{font-size:24px} h2{font-size:18px;margin-top:24px}
          table{width:100%;border-collapse:collapse;margin-top:20px}
          td,th{border:1px solid #ccd3dd;padding:12px;text-align:right;vertical-align:top}
          th{background:#f1f4f8;width:220px}
        </style>
      </head>
      <body>
        <h1>${title}</h1>
        <table>${rows.map(([label, value]) => `<tr><th>${label}</th><td>${value || 'غير مسجل'}</td></tr>`).join('')}</table>
        ${comparisonRows}
      </body>
    </html>
  `);
  report.document.close();
  report.print();
}

function formatScore(value) {
  return value === undefined ? 'غير مسجل' : Number(value).toFixed(2);
}

export default App;
