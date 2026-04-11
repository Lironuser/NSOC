import { useState, useEffect, useCallback } from 'react';
import { Search, Plus, User, Car, FileText, X, Edit2, Save } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { logAction } from '@/lib/audit';
import type { Tables } from '@/integrations/supabase/types';

type PersonRow = Tables<'persons'>;
type VehicleRow = Tables<'vehicles'>;

const peopleStatusOptions = [
  { value: 'clean', label: 'נקי', color: 'bg-nsoc-green' },
  { value: 'suspect', label: 'חשוד', color: 'bg-nsoc-gold' },
  { value: 'wanted', label: 'מבוקש', color: 'bg-nsoc-red' },
  { value: 'suspect_detained', label: 'חשוד - במעצר', color: 'bg-orange-500' },
  { value: 'imprisoned', label: 'כלוא', color: 'bg-purple-600' },
] as const;

const vehicleStatusOptions = [
  { value: 'fine', label: 'מאושר', color: 'bg-nsoc-green' },
  { value: 'off the road', label: 'ירד מהכביש', color: 'bg-nsoc-gold' },
  { value: 'stolen', label: 'גנוב', color: 'bg-nsoc-red' },
] as const;

const carMakes = ['Toyota', 'Hyundai', 'Kia', 'Mazda', 'BMW', 'Mercedes', 'Audi', 'Volkswagen', 'Skoda', 'Nissan', 'Honda', 'Suzuki', 'Mitsubishi', 'Subaru', 'Chevrolet', 'Ford', 'Peugeot', 'Citroen', 'Renault', 'Fiat', 'Seat', 'Opel'];
const carModels: Record<string, string[]> = {
  'Toyota': ['Corolla', 'Camry', 'Yaris', 'RAV4', 'Land Cruiser', 'Hilux', 'C-HR', 'Auris'],
  'Hyundai': ['i10', 'i20', 'i25', 'i30', 'Tucson', 'Santa Fe', 'Kona', 'Ioniq', 'Elantra'],
  'Kia': ['Picanto', 'Rio', 'Ceed', 'Sportage', 'Sorento', 'Niro', 'Stonic'],
  'BMW': ['Series 1', 'Series 3', 'Series 5', 'X1', 'X3', 'X5', 'X6'],
  'Mercedes': ['A-Class', 'C-Class', 'E-Class', 'GLA', 'GLC', 'GLE', 'S-Class', 'GLS', 'GT'],
  'Mazda': ['2', '3', '6', 'CX-3', 'CX-5', 'CX-30', 'MX-5'],
  'Volkswagen': ['Polo', 'Golf', 'Passat', 'Tiguan', 'T-Roc', 'ID.3', 'ID.4'],
  'Skoda': ['Fabia', 'Octavia', 'Superb', 'Karoq', 'Kodiaq'],
  'Nissan': ['Micra', 'Note', 'Sentra', 'Altima', 'Qashqai', 'X-Trail', 'Juke'],
  'Honda': ['Civic', 'Accord', 'Jazz', 'CR-V', 'HR-V'],
  'Suzuki': ['Swift', 'Baleno', 'Vitara', 'S-Cross'],
  'Mitsubishi': ['Mirage', 'Lancer', 'Outlander', 'ASX'],
  'Subaru': ['Impreza', 'Legacy', 'Forester', 'XV'],
  'Chevrolet': ['Spark', 'Sonic', 'Cruze', 'Malibu', 'Equinox'],
  'Ford': ['Fiesta', 'Focus', 'Fusion', 'Mustang', 'Escape'],
  'Peugeot': ['208', '308', '508', '2008', '3008'],
  'Citroen': ['C1', 'C3', 'C4', 'C5 Aircross'],
  'Renault': ['Clio', 'Megane', 'Talisman', 'Captur', 'Kadjar'], 
  'Fiat': ['Panda', '500', 'Tipo', 'Punto'],
  'Seat': ['Ibiza', 'Leon', 'Ateca', 'Tarraco'],
  'Opel': ['Corsa', 'Astra', 'Insignia', 'Crossland', 'Grandland'],
};
const carColors = ['לבן', 'שחור', 'כסף', 'אפור', 'אדום', 'כחול', 'ירוק','סגול', 'צהוב', 'חום', 'בז\'', 'כתום', 'זהב'];

const getPeopleStatusInfo = (status: string) => peopleStatusOptions.find(s => s.value === status) || peopleStatusOptions[0];
const getVehicleStatusInfo = (status: string) => vehicleStatusOptions.find(s => s.value === status) || vehicleStatusOptions[0];

interface IntelligenceModuleProps {
  operatorName?: string;
}

const IntelligenceModule = ({ operatorName = 'operator' }: IntelligenceModuleProps) => {
  const [tab, setTab] = useState<'persons' | 'vehicles'>('persons');
  const [searchQuery, setSearchQuery] = useState('');
  const [persons, setPersons] = useState<PersonRow[]>([]);
  const [vehicles, setVehicles] = useState<VehicleRow[]>([]);
  const [selectedPerson, setSelectedPerson] = useState<PersonRow | null>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleRow | null>(null);
  const [showAddModal, setShowAddModal] = useState<'person' | 'vehicle' | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [newNote, setNewNote] = useState('');

  // Person form
  const [personForm, setPersonForm] = useState({ name: '', id_number: '', phone: '', nationality: '', status: 'clean' as string, prison_name: '' });
  // Vehicle form
  const [vehicleForm, setVehicleForm] = useState({ make: '', model: '', sub_model: '', color: '', plate: '', engine_number: '', status: 'fine' as string, owner_person_id: '' });
  const [ownerSearch, setOwnerSearch] = useState('');

  const fetchData = useCallback(async () => {
    const [{ data: p }, { data: v }] = await Promise.all([
      supabase.from('persons').select('*').order('created_at', { ascending: false }),
      supabase.from('vehicles').select('*').order('created_at', { ascending: false }),
    ]);
    if (p) setPersons(p);
    if (v) setVehicles(v);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filteredPersons = persons.filter(p =>
    !searchQuery || p.name.includes(searchQuery) || p.id_number.includes(searchQuery) || (p.phone || '').includes(searchQuery)
  );
  const filteredVehicles = vehicles.filter(v =>
    !searchQuery || v.plate.includes(searchQuery) || v.make.includes(searchQuery) || v.model.includes(searchQuery)
  );

  const ownerFilteredPersons = persons.filter(p =>
    !ownerSearch || p.name.includes(ownerSearch)
  );

  const addPerson = async () => {
    const { error } = await supabase.from('persons').insert({
      name: personForm.name,
      id_number: personForm.id_number,
      phone: personForm.phone,
      nationality: personForm.nationality,
      status: personForm.status as any,
      prison_name: ['suspect_detained', 'imprisoned'].includes(personForm.status) ? personForm.prison_name : '',
    });
    if (!error) {
      await logAction(operatorName, 'הוספת אדם', `שם: ${personForm.name}, ת.ז.: ${personForm.id_number}`, 'person');
      setShowAddModal(null);
      setPersonForm({ name: '', id_number: '', phone: '', nationality: '', status: 'clean', prison_name: '' });
      fetchData();
    }
  };

  const addVehicle = async () => {
    const { error } = await supabase.from('vehicles').insert({
      make: vehicleForm.make,
      model: vehicleForm.model,
      sub_model: vehicleForm.sub_model || null,
      color: vehicleForm.color,
      plate: vehicleForm.plate,
      engine_number: vehicleForm.engine_number || null,
      owner_person_id: vehicleForm.owner_person_id || null,
    });
    if (!error) {
      await logAction(operatorName, 'הוספת רכב', `לוחית: ${vehicleForm.plate}, ${vehicleForm.make} ${vehicleForm.model}`, 'vehicle');
      setShowAddModal(null);
      setVehicleForm({ make: '', model: '', sub_model: '', color: '', plate: '', engine_number: '', status: 'fine', owner_person_id: '' });
      setOwnerSearch('');
      fetchData();
    }
  };

  const updatePerson = async (person: PersonRow) => {
    const { error } = await supabase.from('persons').update({
      name: person.name,
      id_number: person.id_number,
      phone: person.phone,
      nationality: person.nationality,
      status: person.status,
      prison_name: person.prison_name,
    }).eq('id', person.id);
    if (!error) {
      await logAction(operatorName, 'עדכון אדם', `שם: ${person.name}`, 'person', person.id);
      setEditMode(false);
      fetchData();
    }
  };

  const updateVehicle = async (vehicle: VehicleRow) => {
    const { error } = await supabase.from('vehicles').update({
      make: vehicle.make,
      model: vehicle.model,
      sub_model: vehicle.sub_model,
      color: vehicle.color,
      plate: vehicle.plate,
      engine_number: vehicle.engine_number,
      owner_person_id: vehicle.owner_person_id,
    }).eq('id', vehicle.id);
    if (!error) {
      await logAction(operatorName, 'עדכון רכב', `לוחית: ${vehicle.plate}`, 'vehicle', vehicle.id);
      setEditMode(false);
      fetchData();
    }
  };

  const addNote = async (personId: string) => {
    if (!newNote.trim() || !selectedPerson) return;
    const currentNotes = Array.isArray(selectedPerson.notes) ? selectedPerson.notes : [];
    const updatedNotes = [...currentNotes, { timestamp: new Date().toISOString(), text: newNote }];
    const { error } = await supabase.from('persons').update({ notes: updatedNotes as any }).eq('id', personId);
    if (!error) {
      await logAction(operatorName, 'הוספת הערה', `לאדם: ${selectedPerson.name}`, 'person', personId);
      setNewNote('');
      fetchData();
      // Re-select the updated person
      const { data } = await supabase.from('persons').select('*').eq('id', personId).single();
      if (data) setSelectedPerson(data);
    }
  };

  const getOwnerName = (ownerId: string | null) => {
    if (!ownerId) return 'לא משויך';
    return persons.find(p => p.id === ownerId)?.name || 'לא ידוע';
  };

  return (
    <div className="flex flex-col h-full">
      {/* Top bar */}
      <div className="p-4 border-b border-border" dir="rtl">
        <div className="flex items-center gap-3 mb-3">
          <div className="flex bg-secondary rounded-lg p-0.5">
            <button onClick={() => setTab('persons')}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm transition-all ${tab === 'persons' ? 'bg-primary/20 text-primary' : 'text-muted-foreground'}`}>
              <User className="w-4 h-4" /> אנשים
            </button>
            <button onClick={() => setTab('vehicles')}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm transition-all ${tab === 'vehicles' ? 'bg-primary/20 text-primary' : 'text-muted-foreground'}`}>
              <Car className="w-4 h-4" /> רכבים
            </button>
          </div>
          <button onClick={() => setShowAddModal(tab === 'persons' ? 'person' : 'vehicle')}
            className="mr-auto nsoc-btn-primary px-3 py-2 text-xs flex items-center gap-1">
            <Plus className="w-3.5 h-3.5" /> הוסף {tab === 'persons' ? 'אדם' : 'רכב'}
          </button>
        </div>
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="חיפוש..." className="nsoc-glow-input w-full pr-10" dir="rtl" />
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* List */}
        <div className="w-1/2 overflow-y-auto nsoc-scrollbar border-l border-border p-3 space-y-2" dir="rtl">
          {tab === 'persons' ? filteredPersons.map(p => {
            const si = getPeopleStatusInfo(p.status);
            return (
              <button key={p.id} onClick={() => { setSelectedPerson(p); setSelectedVehicle(null); setEditMode(false); }}
                className={`w-full text-right nsoc-panel p-3 transition-all hover:border-primary/30 ${selectedPerson?.id === p.id ? 'border-primary/50' : ''}`}>
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-sm">{p.name}</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded text-background font-bold ${si.color}`}>{si.label}</span>
                </div>
                <div className="text-xs text-muted-foreground">ת.ז.: {p.id_number} | {p.nationality}</div>
              </button>
            );
          }) : filteredVehicles.map(v => (
            <button key={v.id} onClick={() => { setSelectedVehicle(v); setSelectedPerson(null); setEditMode(false); }}
              className={`w-full text-right nsoc-panel p-3 transition-all hover:border-primary/30 ${selectedVehicle?.id === v.id ? 'border-primary/50' : ''}`}>
              <div className="flex items-center justify-between mb-1">
                <span className="font-mono font-bold text-sm text-primary">{v.plate}</span>
                {v.flagged && <span className="text-[10px] px-2 py-0.5 rounded bg-nsoc-red text-background font-bold">מסומן</span>}
              </div>
              <div className="text-xs text-muted-foreground">{v.make} {v.model} {v.sub_model ? `(${v.sub_model})` : ''} | {v.color} | {getOwnerName(v.owner_person_id)}</div>
            </button>
          ))}
        </div>

        {/* Detail panel */}
        <div className="w-1/2 overflow-y-auto nsoc-scrollbar p-4" dir="rtl">
          {selectedPerson ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center">
                    <User className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <div>
                    {editMode ? (
                      <input value={selectedPerson.name} onChange={e => setSelectedPerson({ ...selectedPerson, name: e.target.value })}
                        className="nsoc-glow-input text-lg font-bold mb-1" />
                    ) : (
                      <h3 className="text-lg font-bold">{selectedPerson.name}</h3>
                    )}
                    <span className={`text-xs px-2 py-0.5 rounded text-background font-bold ${getPeopleStatusInfo(selectedPerson.status).color}`}>
                      {getPeopleStatusInfo(selectedPerson.status).label}
                    </span>
                  </div>
                </div>
                <button onClick={() => {
                  if (editMode) updatePerson(selectedPerson);
                  else setEditMode(true);
                }} className="nsoc-btn-primary px-3 py-1 text-xs flex items-center gap-1">
                  {editMode ? <><Save className="w-3 h-3" /> שמור</> : <><Edit2 className="w-3 h-3" /> ערוך</>}
                </button>
              </div>

              {editMode ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <input value={selectedPerson.id_number} onChange={e => setSelectedPerson({ ...selectedPerson, id_number: e.target.value })}
                      placeholder="ת.ז." className="nsoc-glow-input text-sm" dir="ltr" />
                    <input value={selectedPerson.phone || ''} onChange={e => setSelectedPerson({ ...selectedPerson, phone: e.target.value })}
                      placeholder="טלפון" className="nsoc-glow-input text-sm" dir="ltr" />
                    <input value={selectedPerson.nationality || ''} onChange={e => setSelectedPerson({ ...selectedPerson, nationality: e.target.value })}
                      placeholder="לאום" className="nsoc-glow-input text-sm" />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">רמת סיכון</label>
                    <select value={selectedPerson.status}
                      onChange={e => setSelectedPerson({ ...selectedPerson, status: e.target.value as any })}
                      className="bg-muted text-foreground text-sm rounded px-3 py-2 border border-border w-full">
                      {statusOptions.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                    </select>
                  </div>
                  {['suspect_detained', 'imprisoned'].includes(selectedPerson.status) && (
                    <input value={selectedPerson.prison_name || ''} onChange={e => setSelectedPerson({ ...selectedPerson, prison_name: e.target.value })}
                      placeholder="שם בית הכלא" className="nsoc-glow-input text-sm w-full" />
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="nsoc-panel p-2"><span className="text-muted-foreground text-xs">ת.ז.</span><br />{selectedPerson.id_number}</div>
                  <div className="nsoc-panel p-2"><span className="text-muted-foreground text-xs">טלפון</span><br />{selectedPerson.phone || '—'}</div>
                  <div className="nsoc-panel p-2"><span className="text-muted-foreground text-xs">לאום</span><br />{selectedPerson.nationality || '—'}</div>
                  <div className="nsoc-panel p-2"><span className="text-muted-foreground text-xs">מיקום אחרון</span><br />{selectedPerson.last_location || '—'}</div>
                  {['suspect_detained', 'imprisoned'].includes(selectedPerson.status) && selectedPerson.prison_name && (
                    <div className="nsoc-panel p-2 col-span-2"><span className="text-muted-foreground text-xs">בית כלא</span><br />{selectedPerson.prison_name}</div>
                  )}
                </div>
              )}

              {/* Notes */}
              <div className="nsoc-panel p-3">
                <h4 className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
                  <FileText className="w-3 h-3" /> יומן מודיעין
                </h4>
                <div className="space-y-2 mb-3 max-h-40 overflow-y-auto nsoc-scrollbar">
                  {(Array.isArray(selectedPerson.notes) ? selectedPerson.notes : []).map((n: any, i: number) => (
                    <div key={i} className="text-xs bg-secondary rounded p-2">
                      <span className="text-muted-foreground">{new Date(n.timestamp).toLocaleString('he-IL')}</span>
                      <p className="mt-1">{n.text}</p>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input value={newNote} onChange={(e) => setNewNote(e.target.value)}
                    placeholder="הוסף הערה..." className="nsoc-glow-input flex-1 text-xs py-2" dir="rtl" />
                  <button onClick={() => addNote(selectedPerson.id)} className="nsoc-btn-primary px-3 py-2 text-xs">הוסף</button>
                </div>
              </div>
            </div>
          ) : selectedVehicle ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-lg bg-secondary flex items-center justify-center">
                    <Car className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <div>
                    <h3 className="text-xl font-mono font-bold text-primary">{selectedVehicle.plate}</h3>
                    <p className="text-sm text-muted-foreground">{selectedVehicle.make} {selectedVehicle.model}</p>
                  </div>
                </div>
                <button onClick={() => {
                  if (editMode) updateVehicle(selectedVehicle);
                  else setEditMode(true);
                }} className="nsoc-btn-primary px-3 py-1 text-xs flex items-center gap-1">
                  {editMode ? <><Save className="w-3 h-3" /> שמור</> : <><Edit2 className="w-3 h-3" /> ערוך</>}
                </button>
              </div>

              {editMode ? (
                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">חברה</label>
                    <select value={selectedVehicle.make} onChange={e => setSelectedVehicle({ ...selectedVehicle, make: e.target.value, model: '' })}
                      className="bg-muted text-foreground text-sm rounded px-3 py-2 border border-border w-full">
                      <option value="">בחר חברה</option>
                      {carMakes.map(m => <option key={m} value={m}>{m}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">דגם</label>
                    <select value={selectedVehicle.model} onChange={e => setSelectedVehicle({ ...selectedVehicle, model: e.target.value })}
                      className="bg-muted text-foreground text-sm rounded px-3 py-2 border border-border w-full">
                      <option value="">בחר דגם</option>
                      {(carModels[selectedVehicle.make] || []).map(m => <option key={m} value={m}>{m}</option>)}
                    </select>
                  </div>
                  <input value={selectedVehicle.sub_model || ''} onChange={e => setSelectedVehicle({ ...selectedVehicle, sub_model: e.target.value })}
                    placeholder="תת-דגם (אופציונלי)" className="nsoc-glow-input text-sm w-full" />
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">צבע</label>
                    <select value={selectedVehicle.color} onChange={e => setSelectedVehicle({ ...selectedVehicle, color: e.target.value })}
                      className="bg-muted text-foreground text-sm rounded px-3 py-2 border border-border w-full">
                      <option value="">בחר צבע</option>
                      {carColors.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <input value={selectedVehicle.plate} onChange={e => setSelectedVehicle({ ...selectedVehicle, plate: e.target.value })}
                    placeholder="לוחית רישוי" className="nsoc-glow-input text-sm w-full" dir="ltr" />
                  <input value={selectedVehicle.engine_number || ''} onChange={e => setSelectedVehicle({ ...selectedVehicle, engine_number: e.target.value })}
                    placeholder="מספר סידורי מנוע" className="nsoc-glow-input text-sm w-full" dir="ltr" />
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="nsoc-panel p-2"><span className="text-muted-foreground text-xs">חברה</span><br />{selectedVehicle.make}</div>
                  <div className="nsoc-panel p-2"><span className="text-muted-foreground text-xs">דגם</span><br />{selectedVehicle.model}</div>
                  {selectedVehicle.sub_model && <div className="nsoc-panel p-2"><span className="text-muted-foreground text-xs">תת-דגם</span><br />{selectedVehicle.sub_model}</div>}
                  <div className="nsoc-panel p-2"><span className="text-muted-foreground text-xs">צבע</span><br />{selectedVehicle.color}</div>
                  <div className="nsoc-panel p-2"><span className="text-muted-foreground text-xs">לוחית רישוי</span><br /><span className="font-mono">{selectedVehicle.plate}</span></div>
                  {selectedVehicle.engine_number && <div className="nsoc-panel p-2"><span className="text-muted-foreground text-xs">מספר מנוע</span><br /><span className="font-mono">{selectedVehicle.engine_number}</span></div>}
                  <div className="nsoc-panel p-2 col-span-2"><span className="text-muted-foreground text-xs">שיוך</span><br />{getOwnerName(selectedVehicle.owner_person_id)}</div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
              <Search className="w-12 h-12 mb-3 opacity-20" />
              <p className="text-sm">בחר רשומה לצפייה בפרטים</p>
            </div>
          )}
        </div>
      </div>

      {/* Add Person Modal */}
      {showAddModal === 'person' && (
        <div className="absolute inset-0 bg-background/80 flex items-center justify-center z-50">
          <div className="nsoc-panel p-6 w-[420px] max-h-[80vh] overflow-y-auto nsoc-scrollbar" dir="rtl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-primary font-bold">הוסף אדם חדש</h3>
              <button onClick={() => setShowAddModal(null)}><X className="w-4 h-4 text-muted-foreground" /></button>
            </div>
            <div className="space-y-3">
              <input value={personForm.name} onChange={e => setPersonForm(p => ({ ...p, name: e.target.value }))}
                placeholder="שם מלא" className="nsoc-glow-input w-full text-sm" />
              <input value={personForm.id_number} onChange={e => setPersonForm(p => ({ ...p, id_number: e.target.value }))}
                placeholder="ת.ז." className="nsoc-glow-input w-full text-sm" dir="ltr" />
              <input value={personForm.phone} onChange={e => setPersonForm(p => ({ ...p, phone: e.target.value }))}
                placeholder="טלפון" className="nsoc-glow-input w-full text-sm" dir="ltr" />
              <input value={personForm.nationality} onChange={e => setPersonForm(p => ({ ...p, nationality: e.target.value }))}
                placeholder="לאום" className="nsoc-glow-input w-full text-sm" />
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">רמת סיכון</label>
                <select value={personForm.status} onChange={e => setPersonForm(p => ({ ...p, status: e.target.value }))}
                  className="bg-muted text-foreground text-sm rounded px-3 py-2 border border-border w-full">
                  {statusOptions.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>
              {['suspect_detained', 'imprisoned'].includes(personForm.status) && (
                <input value={personForm.prison_name} onChange={e => setPersonForm(p => ({ ...p, prison_name: e.target.value }))}
                  placeholder="שם בית הכלא" className="nsoc-glow-input w-full text-sm" />
              )}
              <button onClick={addPerson} className="nsoc-btn-primary w-full text-sm">הוסף אדם</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Vehicle Modal */}
      {showAddModal === 'vehicle' && (
        <div className="absolute inset-0 bg-background/80 flex items-center justify-center z-50">
          <div className="nsoc-panel p-6 w-[420px] max-h-[80vh] overflow-y-auto nsoc-scrollbar" dir="rtl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-primary font-bold">הוסף רכב חדש</h3>
              <button onClick={() => setShowAddModal(null)}><X className="w-4 h-4 text-muted-foreground" /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">חברה</label>
                <select value={vehicleForm.make} onChange={e => setVehicleForm(p => ({ ...p, make: e.target.value, model: '' }))}
                  className="bg-muted text-foreground text-sm rounded px-3 py-2 border border-border w-full">
                  <option value="">בחר חברה</option>
                  {carMakes.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">דגם</label>
                <select value={vehicleForm.model} onChange={e => setVehicleForm(p => ({ ...p, model: e.target.value }))}
                  className="bg-muted text-foreground text-sm rounded px-3 py-2 border border-border w-full">
                  <option value="">בחר דגם</option>
                  {(carModels[vehicleForm.make] || []).map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <input value={vehicleForm.sub_model} onChange={e => setVehicleForm(p => ({ ...p, sub_model: e.target.value }))}
                placeholder="תת-דגם (אופציונלי)" className="nsoc-glow-input w-full text-sm" />
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">צבע</label>
                <select value={vehicleForm.color} onChange={e => setVehicleForm(p => ({ ...p, color: e.target.value }))}
                  className="bg-muted text-foreground text-sm rounded px-3 py-2 border border-border w-full">
                  <option value="">בחר צבע</option>
                  {carColors.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <input value={vehicleForm.plate} onChange={e => setVehicleForm(p => ({ ...p, plate: e.target.value }))}
                placeholder="לוחית רישוי" className="nsoc-glow-input w-full text-sm" dir="ltr" />
              <input value={vehicleForm.engine_number} onChange={e => setVehicleForm(p => ({ ...p, engine_number: e.target.value }))}
                placeholder="מספר סידורי מנוע" className="nsoc-glow-input w-full text-sm" dir="ltr" />
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">שיוך לאדם</label>
                <input value={ownerSearch} onChange={e => setOwnerSearch(e.target.value)}
                  placeholder="חפש שם..." className="nsoc-glow-input w-full text-sm mb-2" />
                {ownerSearch && (
                  <div className="max-h-32 overflow-y-auto nsoc-scrollbar border border-border rounded">
                    {ownerFilteredPersons.map(p => (
                      <button key={p.id} onClick={() => { setVehicleForm(f => ({ ...f, owner_person_id: p.id })); setOwnerSearch(p.name); }}
                        className={`w-full text-right px-3 py-2 text-xs hover:bg-primary/10 ${vehicleForm.owner_person_id === p.id ? 'bg-primary/20' : ''}`}>
                        {p.name} ({p.id_number})
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <button onClick={addVehicle} className="nsoc-btn-primary w-full text-sm">הוסף רכב</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default IntelligenceModule;
