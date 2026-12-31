import {
  useEffect,
  useRef,
  useState,
} from 'react';

import { useEscapeKey } from '../use-escape-key.ts';

import type {
  Web_Components_FormControls_CustomSelect_ContainerRef,
  Web_Components_FormControls_CustomSelect_CurrentIndex,
  Web_Components_FormControls_CustomSelect_DisplayText,
  Web_Components_FormControls_CustomSelect_HandleDocumentClick,
  Web_Components_FormControls_CustomSelect_HandleKeyDown,
  Web_Components_FormControls_CustomSelect_NextOption,
  Web_Components_FormControls_CustomSelect_OpenState,
  Web_Components_FormControls_CustomSelect_Props,
  Web_Components_FormControls_CustomSelect_Returns,
  Web_Components_FormControls_CustomSelect_Selected,
  Web_Components_FormControls_CustomSelect_TriggerRef,
  Web_Components_FormControls_FieldError_Props,
  Web_Components_FormControls_FieldError_Returns,
} from '@/types/web/components/form-controls.d.ts';

/**
 * Form Controls - Custom Select.
 *
 * Accessible custom listbox dropdown that replaces native select controls with
 * keyboard navigation, click-outside closing, and canonical placeholder text.
 *
 * @param {Web_Components_FormControls_CustomSelect_Props} props - Props.
 *
 * @returns {Web_Components_FormControls_CustomSelect_Returns}
 *
 * @since 1.0.0
 */
export function CustomSelect(props: Web_Components_FormControls_CustomSelect_Props): Web_Components_FormControls_CustomSelect_Returns {
  const openState: Web_Components_FormControls_CustomSelect_OpenState = useState(false);
  const containerRef: Web_Components_FormControls_CustomSelect_ContainerRef = useRef(null);
  const triggerRef: Web_Components_FormControls_CustomSelect_TriggerRef = useRef(null);
  const selected: Web_Components_FormControls_CustomSelect_Selected = props['options'].find((option) => option['value'] === props['value']);
  const displayText: Web_Components_FormControls_CustomSelect_DisplayText = (selected !== undefined) ? selected['label'] : (props['placeholder'] ?? '— Select one —');

  useEffect(() => {
    if (openState[0] === false) {
      return undefined;
    }

    /**
     * Form Controls - Custom Select - Handle Document Click.
     *
     * Closes the open listbox menu when the visitor clicks outside the custom
     * select container.
     *
     * @param {MouseEvent} event - Event.
     *
     * @returns {void}
     *
     * @since 1.0.0
     */
    const handleDocumentClick: Web_Components_FormControls_CustomSelect_HandleDocumentClick = (event) => {
      if (
        containerRef['current'] !== null
        && event['target'] instanceof Node
        && containerRef['current'].contains(event['target']) === false
      ) {
        openState[1](false);
      }

      return;
    };

    document.addEventListener('mousedown', handleDocumentClick);

    return () => {
      document.removeEventListener('mousedown', handleDocumentClick);

      return;
    };
  }, [openState[0]]);

  useEscapeKey(() => {
    openState[1](false);

    if (triggerRef.current !== null) {
      triggerRef.current.focus();
    }

    return;
  }, openState[0]);

  /**
   * Form Controls - Custom Select - Handle Key Down.
   *
   * Supports ArrowUp or ArrowDown to step through selectable options with the
   * keyboard.
   *
   * @param {KeyboardEvent<HTMLButtonElement>} event - Event.
   *
   * @returns {void}
   *
   * @since 1.0.0
   */
  const handleKeyDown: Web_Components_FormControls_CustomSelect_HandleKeyDown = (event) => {
    if (event['key'] === 'ArrowDown' || event['key'] === 'ArrowUp') {
      event.preventDefault();

      const currentIndex: Web_Components_FormControls_CustomSelect_CurrentIndex = props['options'].findIndex((option) => option['value'] === props['value']);
      const nextIndex: Web_Components_FormControls_CustomSelect_CurrentIndex = (event['key'] === 'ArrowDown') ? Math.min(props['options'].length - 1, currentIndex + 1) : Math.max(0, currentIndex - 1);
      const nextOption: Web_Components_FormControls_CustomSelect_NextOption = props['options'][nextIndex];

      if (nextOption !== undefined) {
        props.onChange(nextOption['value']);
      }
    }

    return;
  };

  return (
    <div className="custom-select" ref={containerRef}>
      <button
        aria-describedby={props['describedBy']}
        aria-expanded={openState[0]}
        aria-haspopup="listbox"
        aria-invalid={(props['invalid'] === true) ? 'true' : undefined}
        aria-label={props['label']}
        className="custom-select-trigger"
        disabled={props['disabled']}
        id={props['id']}
        onClick={() => {
          openState[1](openState[0] === false);

          return;
        }}
        onKeyDown={handleKeyDown}
        ref={triggerRef}
        type="button"
      >
        <span>{displayText}</span>
        <svg
          aria-hidden="true"
          className="custom-select-caret"
          height="12"
          viewBox="0 0 12 12"
          width="12"
        >
          <path
            d="M2.5 4.25L6 7.75L9.5 4.25"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
          />
        </svg>
      </button>

      {
        (openState[0] === true) && (
          <ul aria-label={props['label']} className="custom-select-menu" role="listbox">
            {props['options'].map((option) => (
              <li
                aria-selected={option['value'] === props['value']}
                className={(option['value'] === props['value']) ? 'custom-select-option custom-select-option-selected' : 'custom-select-option'}
                key={option['value']}
                onClick={() => {
                  props.onChange(option['value']);

                  openState[1](false);

                  return;
                }}
                onKeyDown={(event) => {
                  if (event['key'] === 'Enter' || event['key'] === ' ') {
                    event.preventDefault();

                    props.onChange(option['value']);

                    openState[1](false);

                    if (triggerRef.current !== null) {
                      triggerRef.current.focus();
                    }
                  }

                  return;
                }}
                role="option"
                tabIndex={0}
              >
                {option['label']}
              </li>
            ))}
          </ul>
        )
      }
    </div>
  );
}

/**
 * Form Controls - Field Error.
 *
 * Renders an accessible inline validation message below an invalid form field
 * using role="alert" so assistive technology announces errors immediately.
 *
 * @param {Web_Components_FormControls_FieldError_Props} props - Props.
 *
 * @returns {Web_Components_FormControls_FieldError_Returns}
 *
 * @since 1.0.0
 */
export function FieldError(props: Web_Components_FormControls_FieldError_Props): Web_Components_FormControls_FieldError_Returns {
  if (props['message'] === undefined || props['message'] === '') {
    return null;
  }

  return (
    <small className="field-error" id={props['id']} role="alert">
      {props['message']}
    </small>
  );
}
