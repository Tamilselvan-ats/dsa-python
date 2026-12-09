import React, { useEffect, useRef } from 'react';
import { EditorState, Compartment } from '@codemirror/state';
import { EditorView, keymap, lineNumbers, highlightActiveLine, highlightActiveLineGutter } from '@codemirror/view';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { python } from '@codemirror/lang-python';
import { oneDark } from '@codemirror/theme-one-dark';
import { indentUnit, syntaxHighlighting, defaultHighlightStyle } from '@codemirror/language';
import { useApp } from '../../app/providers/AppProvider';

interface PythonCodeEditorProps {
  value: string;
  onChange: (val: string) => void;
  onRun?: () => void;
  minHeight?: string;
  ariaLabel?: string;
  readOnly?: boolean;
}

export const PythonCodeEditor: React.FC<PythonCodeEditorProps> = ({
  value,
  onChange,
  onRun,
  minHeight = '200px',
  ariaLabel = 'Python code editor',
  readOnly = false,
}) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  const onRunRef = useRef(onRun);
  onChangeRef.current = onChange;
  onRunRef.current = onRun;

  const { settings } = useApp();
  const themeCompartment = useRef(new Compartment());
  const tabCompartment = useRef(new Compartment());
  const fontCompartment = useRef(new Compartment());

  useEffect(() => {
    if (!hostRef.current) return;

    const buildTheme = (fontSize: number, isDark: boolean) =>
      EditorView.theme(
        {
          '&': {
            fontSize: `${fontSize}px`,
            minHeight,
            backgroundColor: isDark ? '#0e1116' : '#f8fafc',
          },
          '.cm-scroller': {
            fontFamily:
              'JetBrains Mono, Fira Code, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
            lineHeight: '1.55',
            minHeight,
          },
          '.cm-gutters': {
            backgroundColor: isDark ? '#111419' : '#f1f5f9',
            borderRight: isDark ? '1px solid #262d3a' : '1px solid #e2e8f0',
          },
        },
        { dark: isDark },
      );

    const state = EditorState.create({
      doc: value,
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        highlightActiveLine(),
        history(),
        python(),
        syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
        tabCompartment.current.of(indentUnit.of(' '.repeat(settings.tabSize))),
        themeCompartment.current.of(settings.theme === 'dark' ? oneDark : []),
        fontCompartment.current.of(buildTheme(settings.editorFontSize, settings.theme === 'dark')),
        EditorState.readOnly.of(readOnly),
        EditorView.contentAttributes.of({ 'aria-label': ariaLabel }),
        keymap.of([
          {
            key: 'Mod-Enter',
            run: () => {
              onRunRef.current?.();
              return true;
            },
          },
          indentWithTab,
          ...defaultKeymap,
          ...historyKeymap,
        ]),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            onChangeRef.current(update.state.doc.toString());
          }
        }),
      ],
    });

    const view = new EditorView({ state, parent: hostRef.current });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // Intentionally initialize editor once on mount; external updates synced below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (current !== value) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: value },
      });
    }
  }, [value]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const isDark = settings.theme === 'dark';
    view.dispatch({
      effects: [
        tabCompartment.current.reconfigure(indentUnit.of(' '.repeat(settings.tabSize))),
        themeCompartment.current.reconfigure(isDark ? oneDark : []),
        fontCompartment.current.reconfigure(
          EditorView.theme(
            {
              '&': {
                fontSize: `${settings.editorFontSize}px`,
                minHeight,
                backgroundColor: isDark ? '#0e1116' : '#f8fafc',
              },
              '.cm-scroller': {
                fontFamily:
                  'JetBrains Mono, Fira Code, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                lineHeight: '1.55',
                minHeight,
              },
              '.cm-gutters': {
                backgroundColor: isDark ? '#111419' : '#f1f5f9',
                borderRight: isDark ? '1px solid #262d3a' : '1px solid #e2e8f0',
              },
            },
            { dark: isDark },
          ),
        ),
      ],
    });
  }, [settings.editorFontSize, settings.tabSize, settings.theme, minHeight]);

  return (
    <div
      ref={hostRef}
      className="overflow-hidden rounded-lg border border-charcoal-600 focus-within:border-amberlab-400/70"
    />
  );
};
