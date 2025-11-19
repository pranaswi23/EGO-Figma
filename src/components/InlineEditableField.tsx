import React, { useState, useRef, useEffect } from 'react';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Button } from './ui/button';
import { Check, X, Edit2, Loader2 } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';

interface InlineEditableFieldProps {
  value: string | number | undefined | null;
  onSave: (newValue: string | number) => Promise<void>;
  type?: 'text' | 'number' | 'textarea' | 'price';
  placeholder?: string;
  className?: string;
  displayFormatter?: (value: string | number | undefined | null) => string;
  validator?: (value: string | number) => boolean;
  validationMessage?: string;
  minWidth?: string;
  maxLength?: number;
  disabled?: boolean;
  editIconSize?: 'sm' | 'md';
}

export function InlineEditableField({
  value,
  onSave,
  type = 'text',
  placeholder = '—',
  className = '',
  displayFormatter,
  validator,
  validationMessage = 'Invalid value',
  minWidth = '60px',
  maxLength,
  disabled = false,
  editIconSize = 'sm'
}: InlineEditableFieldProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);

  // Format display value
  const displayValue = displayFormatter 
    ? displayFormatter(value)
    : value !== null && value !== undefined && value !== '' 
      ? String(value) 
      : placeholder;

  // Start editing
  const handleEdit = () => {
    if (disabled) return;
    
    const initialValue = value !== null && value !== undefined ? String(value) : '';
    setEditValue(initialValue);
    setIsEditing(true);
    setError(null);
  };

  // Focus input when editing starts
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      if (type !== 'textarea') {
        inputRef.current.select();
      }
    }
  }, [isEditing, type]);

  // Cancel editing
  const handleCancel = () => {
    setIsEditing(false);
    setEditValue('');
    setError(null);
  };

  // Save changes
  const handleSave = async () => {
    // Validate
    let processedValue: string | number = editValue.trim();
    
    if (type === 'number' || type === 'price') {
      const numValue = parseFloat(processedValue);
      if (isNaN(numValue)) {
        setError('Must be a valid number');
        return;
      }
      processedValue = numValue;
    }

    if (validator && !validator(processedValue)) {
      setError(validationMessage);
      return;
    }

    // Save
    setIsSaving(true);
    setError(null);

    try {
      await onSave(processedValue);
      setIsEditing(false);
      setEditValue('');
    } catch (err) {
      console.error('Error saving field:', err);
      setError(err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setIsSaving(false);
    }
  };

  // Handle keyboard shortcuts
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && type !== 'textarea') {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      handleCancel();
    }
  };

  if (!isEditing) {
    // Display mode
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <div
              className={`group inline-flex items-center gap-1 cursor-pointer hover:bg-accent/50 rounded px-1 py-0.5 transition-colors ${className} ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
              onClick={handleEdit}
              style={{ minWidth }}
            >
              <span className={displayValue === placeholder ? 'text-muted-foreground' : ''}>
                {displayValue}
              </span>
              {!disabled && (
                <Edit2 
                  className={`${editIconSize === 'sm' ? 'h-3 w-3' : 'h-3.5 w-3.5'} opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground`} 
                />
              )}
            </div>
          </TooltipTrigger>
          <TooltipContent>
            {disabled ? 'Editing disabled' : 'Click to edit'}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  // Edit mode
  return (
    <div className="inline-flex items-center gap-1" style={{ minWidth }}>
      {type === 'textarea' ? (
        <Textarea
          ref={inputRef as React.RefObject<HTMLTextAreaElement>}
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onKeyDown={handleKeyDown}
          className={`h-20 text-xs ${error ? 'border-red-500' : ''}`}
          disabled={isSaving}
          maxLength={maxLength}
        />
      ) : (
        <Input
          ref={inputRef as React.RefObject<HTMLInputElement>}
          type={type === 'price' || type === 'number' ? 'number' : 'text'}
          step={type === 'price' ? '0.01' : undefined}
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onKeyDown={handleKeyDown}
          className={`h-7 text-xs ${error ? 'border-red-500' : ''}`}
          disabled={isSaving}
          maxLength={maxLength}
        />
      )}
      
      <div className="flex items-center gap-1">
        <Button
          size="sm"
          variant="ghost"
          className="h-6 w-6 p-0"
          onClick={handleSave}
          disabled={isSaving}
        >
          {isSaving ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <Check className="h-3 w-3 text-green-600" />
          )}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="h-6 w-6 p-0"
          onClick={handleCancel}
          disabled={isSaving}
        >
          <X className="h-3 w-3 text-red-600" />
        </Button>
      </div>
      
      {error && (
        <span className="text-xs text-red-500 absolute mt-8">{error}</span>
      )}
    </div>
  );
}
