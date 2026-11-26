import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Briefcase,
  Check,
  Crosshair,
  Home,
  MapPin,
  Plus,
  X,
} from 'lucide-react';
import type { Address } from '../types/deskpro';

interface AddressSheetProps {
  isOpen: boolean;
  addresses: Address[];
  selectedAddress: Address;
  onClose: () => void;
  onSelect: (address: Address) => void;
  onAddAddress: (address: Address) => void;
}

export function AddressSheet({
  isOpen,
  addresses,
  selectedAddress,
  onClose,
  onSelect,
  onAddAddress,
}: AddressSheetProps) {
  const [detecting, setDetecting] = useState(false);
  const [showNewForm, setShowNewForm] = useState(false);
  const [label, setLabel] = useState('');
  const [area, setArea] = useState('');
  const [fullAddress, setFullAddress] = useState('');
  const [tag, setTag] = useState<'Home' | 'Work' | 'Other'>('Home');

  const handleUseCurrentLocation = () => {
    setDetecting(true);
    window.setTimeout(() => {
      const gpsAddress: Address = {
        id: 'addr-gps',
        label: 'Current Location · Indiranagar',
        area: '12th Main, HAL 2nd Stage, Indiranagar',
        fullAddress: '12th Main Rd, HAL 2nd Stage, Indiranagar, Bengaluru 560008',
        tag: 'Other',
      };
      onSelect(gpsAddress);
      setDetecting(false);
      onClose();
    }, 550);
  };

  const handleSaveNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!area.trim() || !fullAddress.trim()) return;
    const newAddr: Address = {
      id: `addr-${Date.now()}`,
      label: label.trim() ? `${tag} · ${label.trim()}` : `${tag} · ${area.trim()}`,
      area: area.trim(),
      fullAddress: fullAddress.trim(),
      tag,
    };
    onAddAddress(newAddr);
    onSelect(newAddr);
    setLabel('');
    setArea('');
    setFullAddress('');
    setShowNewForm(false);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/50 backdrop-blur-xs"
          />

          <motion.div
            initial={{ y: '100%', opacity: 0.8 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label="Select delivery address"
            className="relative z-10 w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[85vh] flex flex-col overflow-hidden"
          >
            {/* Mobile grab handle */}
            <div className="sm:hidden pt-3 pb-1">
              <div className="w-10 h-1.5 bg-neutral-300 rounded-full mx-auto" />
            </div>

            <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-100">
              <div>
                <h2 className="font-display text-lg font-bold text-[#1C1C1C]">
                  Select delivery location
                </h2>
                <p className="text-xs text-[#595959]">
                  Showing live kitchens delivering to your area
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close address selector"
                className="min-w-[44px] min-h-[44px] rounded-full hover:bg-neutral-100 flex items-center justify-center text-[#1C1C1C] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-5">
              {/* Live GPS trigger */}
              <button
                type="button"
                onClick={handleUseCurrentLocation}
                disabled={detecting}
                className="w-full min-h-[56px] px-4 py-3 rounded-2xl border border-[#E23744]/25 bg-[#E23744]/[0.04] hover:bg-[#E23744]/[0.08] flex items-center gap-3 text-left transition-colors cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-[#E23744] text-white flex items-center justify-center shrink-0">
                  <Crosshair className={`w-5 h-5 ${detecting ? 'animate-spin' : ''}`} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-[#E23744]">
                    {detecting ? 'Detecting precise GPS location...' : 'Use current location'}
                  </p>
                  <p className="text-xs text-[#595959] truncate">
                    Enable GPS for accurate doorstep delivery
                  </p>
                </div>
              </button>

              {/* Saved addresses */}
              <div>
                <h3 className="text-xs font-semibold text-[#595959] mb-2.5">
                  Saved Addresses
                </h3>
                <div className="divide-y divide-neutral-100 border border-neutral-200 rounded-2xl overflow-hidden">
                  {addresses.map((addr) => {
                    const isSelected = selectedAddress.id === addr.id;
                    const Icon = addr.tag === 'Home' ? Home : addr.tag === 'Work' ? Briefcase : MapPin;
                    return (
                      <button
                        key={addr.id}
                        type="button"
                        onClick={() => {
                          onSelect(addr);
                          onClose();
                        }}
                        className={`w-full px-4 py-3.5 flex items-start gap-3 text-left transition-colors cursor-pointer ${
                          isSelected ? 'bg-rose-50/40' : 'bg-white hover:bg-neutral-50'
                        }`}
                      >
                        <div
                          className={`mt-0.5 w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                            isSelected
                              ? 'bg-[#E23744] text-white'
                              : 'bg-neutral-100 text-[#1C1C1C]'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-bold text-[#1C1C1C] truncate">
                              {addr.label}
                            </p>
                            {isSelected && (
                              <Check className="w-4 h-4 text-[#E23744] shrink-0" />
                            )}
                          </div>
                          <p className="text-xs text-[#595959] mt-0.5 line-clamp-2">
                            {addr.fullAddress}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Add new address */}
              {!showNewForm ? (
                <button
                  type="button"
                  onClick={() => setShowNewForm(true)}
                  className="w-full min-h-[48px] px-4 py-3 rounded-xl border border-dashed border-neutral-300 hover:border-[#E23744] text-sm font-semibold text-[#1C1C1C] hover:text-[#E23744] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add new delivery address</span>
                </button>
              ) : (
                <form
                  onSubmit={handleSaveNew}
                  className="p-4 rounded-2xl border border-neutral-200 bg-neutral-50/70 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-[#1C1C1C]">New Address</h4>
                    <div className="flex items-center gap-1 p-0.5 bg-white border border-neutral-200 rounded-lg">
                      {(['Home', 'Work', 'Other'] as const).map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setTag(t)}
                          className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                            tag === t
                              ? 'bg-[#1C1C1C] text-white'
                              : 'text-[#595959] hover:text-[#1C1C1C]'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                  <input
                    type="text"
                    required
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    placeholder="Locality / Area (e.g., MG Road, Bengaluru)"
                    className="w-full h-11 px-3.5 rounded-xl bg-white border border-neutral-300 text-sm focus:outline-none focus:border-[#1C1C1C]"
                  />
                  <input
                    type="text"
                    required
                    value={fullAddress}
                    onChange={(e) => setFullAddress(e.target.value)}
                    placeholder="Flat, Floor, Building Name, Landmark"
                    className="w-full h-11 px-3.5 rounded-xl bg-white border border-neutral-300 text-sm focus:outline-none focus:border-[#1C1C1C]"
                  />
                  <input
                    type="text"
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                    placeholder="Short nickname (optional)"
                    className="w-full h-11 px-3.5 rounded-xl bg-white border border-neutral-300 text-sm focus:outline-none focus:border-[#1C1C1C]"
                  />
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowNewForm(false)}
                      className="flex-1 h-11 rounded-xl border border-neutral-300 bg-white text-sm font-semibold text-[#1C1C1C] cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 h-11 rounded-xl bg-[#E23744] hover:bg-[#C82835] text-white text-sm font-semibold cursor-pointer"
                    >
                      Save & Select
                    </button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
