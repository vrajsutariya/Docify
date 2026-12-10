import React, { useState, useCallback, useRef } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'motion/react';
import {
  UploadCloud,
  FileText,
  FileSpreadsheet,
  Image as ImageIcon,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { FilePreview } from './FilePreview';
import { uploadFile, formatBytes } from '../../services/documentService';
import { Button } from '../common/Button';
import { UpgradePlanModal } from '../common/UpgradePlanModal';
import { useMagicBentoGlow, BentoSurfaceOverlays } from '../common/Card';
import { useAuth } from '../../context/AuthContext';

const MB = 1024 * 1024;
const PLAN_LIMITS = {
  free: { maxFileMb: 20, storageQuotaMb: 20 },
  plus: { maxFileMb: 50, storageQuotaMb: 1024 },
  pro: { maxFileMb: 200, storageQuotaMb: 10240 },
};

const ACCEPTED_FILE_TYPES = {
  'application/pdf': ['.pdf'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  'application/msword': ['.doc'],
  'text/plain': ['.txt'],
  'text/csv': ['.csv'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
  'application/vnd.ms-excel': ['.xls'],
  'image/png': ['.png'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/webp': ['.webp'],
  'image/tiff': ['.tiff'],
};

const FORMAT_PILLS = [
  { label: '.pdf', icon: FileText, category: 'Documents' },
  { label: '.docx', icon: FileText, category: 'Documents' },
  { label: '.txt', icon: FileText, category: 'Plain Text' },
  { label: '.csv', icon: FileSpreadsheet, category: 'Tabular' },
  { label: '.xlsx', icon: FileSpreadsheet, category: 'Excel' },
  { label: '.png', icon: ImageIcon, category: 'Images / OCR' },
  { label: '.jpg', icon: ImageIcon, category: 'Images / OCR' },
];

export const DropZone = ({
  onUploadSuccess,
  onUploadError,
  autoUpload = true,
  className = '',
}) => {
  const { user, userPlan } = useAuth();
  const isAdmin = ['admin', 'super_admin'].includes(user?.role);
  const effectivePlan = isAdmin ? 'pro' : userPlan || 'free';
  const limits = PLAN_LIMITS[effectivePlan] || PLAN_LIMITS.free;
  const maxFileBytes = limits.maxFileMb * MB;
  const storageQuotaBytes = limits.storageQuotaMb * MB;
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadedDoc, setUploadedDoc] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [upgradeRequired, setUpgradeRequired] = useState(false);
  const [showPlanModal, setShowPlanModal] = useState(false);
  const isUploadingRef = useRef(false);
  const dropBoxRef = useRef(null);

  useMagicBentoGlow(dropBoxRef, true, 300);

  const handleUpload = useCallback(
    async (fileToUpload) => {
      // Guard against duplicate upload requests
      if (!fileToUpload || isUploadingRef.current) return;

      isUploadingRef.current = true;
      setIsUploading(true);
      setUploadProgress(0);
      setErrorMessage(null);
      setUpgradeRequired(false);

      try {
        const response = await uploadFile(fileToUpload, (progress) => {
          setUploadProgress(progress);
        });

        const docData = response?.data || response;
        setUploadedDoc(docData);
        setIsUploading(false);
        isUploadingRef.current = false;

        if (onUploadSuccess) {
          onUploadSuccess(docData);
        }
      } catch (err) {
        setIsUploading(false);
        isUploadingRef.current = false;
        const msg =
          err?.response?.data?.message ||
          err?.message ||
          'Upload failed. Please check file format and network connection.';
        setErrorMessage(msg);
        if (msg.toLowerCase().includes('upgrade') || msg.toLowerCase().includes('20 mb')) {
          setUpgradeRequired(true);
        }

        if (onUploadError) {
          onUploadError(err);
        }
      }
    },
    [onUploadSuccess, onUploadError]
  );

  const onDrop = useCallback(
    (acceptedFiles, fileRejections) => {
      if (isUploadingRef.current) return;
      setErrorMessage(null);
      setUpgradeRequired(false);

      // Handle Rejections
      if (fileRejections && fileRejections.length > 0) {
        const firstRejection = fileRejections[0];
        const error = firstRejection.errors[0];

        if (error.code === 'file-too-large') {
          setErrorMessage(
            `File exceeds the maximum ${limits.maxFileMb} MB upload limit (${formatBytes(firstRejection.file.size)}). Please upgrade to the Pro plan.`
          );
          setUpgradeRequired(true);
        } else if (error.code === 'file-invalid-type') {
          setErrorMessage(`Invalid format (${firstRejection.file.name}). Supported: PDF, DOCX, TXT, CSV, XLSX, PNG, JPG.`);
        } else {
          setErrorMessage(error.message || 'File could not be accepted.');
        }
        return;
      }

      if (acceptedFiles && acceptedFiles.length > 0) {
        const file = acceptedFiles[0];
        const usedBytes = user?.storageUsedBytes || 0;

        if (!isAdmin) {
          if (file.size > 50 * MB && effectivePlan !== 'pro') {
            setErrorMessage(
              `File is more than 50 MB (${formatBytes(file.size)}). Please upgrade to the Pro plan to upload files over 50 MB.`
            );
            setUpgradeRequired(true);
            return;
          }

          if (file.size > 20 * MB && effectivePlan === 'free') {
            setErrorMessage(
              `File is between 20 MB and 50 MB (${formatBytes(file.size)}). Please upgrade to the Plus plan to upload files up to 50 MB.`
            );
            setUpgradeRequired(true);
            return;
          }

          if (usedBytes + file.size > storageQuotaBytes) {
            const nextPlan = effectivePlan === 'free' ? 'Plus' : 'Pro';
            setErrorMessage(
              `Uploading this document would exceed your ${limits.storageQuotaMb} MB storage limit. Please upgrade to the ${nextPlan} plan.`
            );
            setUpgradeRequired(true);
            return;
          }
        }
        setSelectedFile(file);
        setUploadedDoc(null);

        if (autoUpload) {
          handleUpload(file);
        }
      }
    },
    [autoUpload, handleUpload, isAdmin, user, effectivePlan, limits, storageQuotaBytes]
  );

  const {
    getRootProps,
    getInputProps,
    isDragActive,
    isDragAccept,
    isDragReject,
  } = useDropzone({
    onDrop,
    accept: ACCEPTED_FILE_TYPES,
    maxSize: isAdmin ? undefined : Math.max(maxFileBytes, 200 * MB),
    multiple: false,
    disabled: isUploading,
  });

  const handleRemove = () => {
    setSelectedFile(null);
    setUploadedDoc(null);
    setUploadProgress(0);
    setErrorMessage(null);
  };

  return (
    <div className={`w-full max-w-3xl mx-auto space-y-6 ${className}`}>
      {/* Upload Box matching SRS "one clear action per screen, big upload box as main focus" */}
      <motion.div
        ref={dropBoxRef}
        {...getRootProps()}
        whileHover={{ scale: isUploading ? 1 : 1.008 }}
        whileTap={{ scale: isUploading ? 1 : 0.995 }}
        className={`relative overflow-hidden cursor-pointer rounded-2xl border-2 border-dashed p-8 sm:p-12 text-center transition-all duration-300 ${
          isDragActive
            ? 'border-accent dark:border-accent-light bg-accent/5 dark:bg-accent/10 shadow-glow-cyan animate-pulse-glow'
            : isDragReject
            ? 'border-status-error bg-status-error/10'
            : 'border-accent/40 dark:border-accent-light/35 hover:border-accent dark:hover:border-accent-light bg-light-surface/40 dark:bg-dark-surface/40 hover:bg-light-surface/70 dark:hover:bg-dark-surface/70 hover:shadow-glow-cyan'
        } ${isUploading ? 'pointer-events-none opacity-80' : ''}`}
      >
        <BentoSurfaceOverlays rounded="rounded-2xl" />
        <input {...getInputProps()} />

        <div className="flex flex-col items-center justify-center space-y-4">
          {/* Pulsing Animated Cloud Icon */}
          <motion.div
            animate={
              isDragActive
                ? { y: [-4, 4, -4], scale: 1.15 }
                : { y: 0, scale: 1 }
            }
            transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
            className={`p-4 sm:p-5 rounded-2xl ${
              isDragActive
                ? 'bg-gradient-to-tr from-cyan-500 to-teal-400 text-black shadow-glow-cyan'
                : 'bg-light-surface dark:bg-dark-surface text-accent-dark dark:text-accent-light border border-light-border dark:border-dark-border group-hover:scale-105'
            }`}
          >
            <UploadCloud className="w-10 h-10 sm:w-12 sm:h-12" />
          </motion.div>

          <div className="space-y-1.5 max-w-md">
            <h3 className="font-heading text-lg sm:text-xl font-bold text-light-heading dark:text-dark-heading">
              {isDragActive
                ? 'Drop your document here now'
                : 'Drag & Drop your document here, or click to browse'}
            </h3>
            <p className="text-xs sm:text-sm text-light-body dark:text-dark-body">
              Supports digital PDFs, Word docs, scanned images with Gujarati/Hindi OCR, and data sheets{' '}
              {isAdmin ? (
                <strong className="text-accent-dark dark:text-accent-light font-semibold">(Unlimited size)</strong>
              ) : (
                <>
                  up to <strong className="text-accent-dark dark:text-accent-light font-semibold">{limits.maxFileMb} MB</strong>
                </>
              )}
            </p>
          </div>

          {/* Supported Format Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2 max-w-lg">
            {FORMAT_PILLS.map((pill) => {
              const Icon = pill.icon;
              return (
                <span
                  key={pill.label}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-mono font-medium bg-light-bg dark:bg-dark-bg border border-light-border dark:border-dark-border text-light-body dark:text-dark-body hover:border-accent dark:hover:border-accent-light transition-colors"
                >
                  <Icon className="w-3 h-3 text-accent-dark dark:text-accent-light" />
                  {pill.label}
                </span>
              );
            })}
          </div>
        </div>
      </motion.div>

      {/* Error Banner */}
      <AnimatePresence>
        {errorMessage && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="p-3.5 rounded-xl bg-status-error/10 border border-status-error/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-status-error"
          >
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span className="font-medium">{errorMessage}</span>
            </div>
            {upgradeRequired && !isAdmin && (
              <Button
                variant="primary"
                size="sm"
                leftIcon={Sparkles}
                onClick={() => setShowPlanModal(true)}
                className="shrink-0"
              >
                Upgrade Plan
              </Button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <UpgradePlanModal
        isOpen={showPlanModal}
        onClose={() => setShowPlanModal(false)}
      />

      {/* Selected File / Upload Progress / Document Preview Card */}
      <AnimatePresence>
        {(selectedFile || uploadedDoc) && (
          <FilePreview
            file={selectedFile}
            document={uploadedDoc}
            progress={uploadProgress}
            uploading={isUploading}
            error={errorMessage}
            onRemove={handleRemove}
            onProcess={
              !autoUpload && selectedFile && !uploadedDoc && !isUploading
                ? () => handleUpload(selectedFile)
                : null
            }
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default DropZone;
