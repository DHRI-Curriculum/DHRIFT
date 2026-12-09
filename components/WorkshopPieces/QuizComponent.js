import { useState } from 'react';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormLabel from '@mui/material/FormLabel';
import Checkbox from '@mui/material/Checkbox';
import Button from '@mui/material/Button';

// evaluate quiz questions
export default function QuizComponent({ className, children }) {

    // null until the first check, then 'correct' or 'incorrect'
    const [result, setResult] = useState(null);
    // bumps on every check so the result message re-animates on repeat attempts
    const [attempt, setAttempt] = useState(0);
    const disabled = result === 'correct';

    // list of <li> nodes inside a single <ul>; build labels directly from React children
    const listRoot = Array.isArray(children) ? children[0] : children;
    const listItemsRaw = listRoot?.props?.children;
    const listItems = Array.isArray(listItemsRaw) ? listItemsRaw : (listItemsRaw != null ? [listItemsRaw] : []);

    const getText = (node) => {
        if (node == null) return '';
        if (typeof node === 'string') return node;
        if (Array.isArray(node)) return node.map(getText).join('');
        if (node.props && node.props.children !== undefined) return getText(node.props.children);
        return '';
    };

    const lis = listItems
        .map((child, index) => {
            if (!child || child.type !== 'li') return null;
            const rawText = getText(child.props?.children || '').replace(/\r\n?/g, '\n');
            let text = rawText;
            let correct = false;
            // Determine correctness by trailing '*', ignoring trailing whitespace
            const m = /(.*?)(\s*\*)\s*$/.exec(text);
            if (m) {
                correct = true;
                text = m[1];
            }
            const label = text.trimEnd();
            return { index, correct, li: label };
        })
        .filter(Boolean);

    const onSubmit = (e) => {
        e.preventDefault();
        // which checkboxes are checked
        const checked = Array.from(e.target.querySelectorAll('input[type="checkbox"]:checked')).map(checkbox => checkbox.value);
        const checkedToInt = checked.map(checked => parseInt(checked));
        const correctLIindexes = lis.filter(li => li.correct).map(li => li.index);
        const CorrectLIstoInt = correctLIindexes.map(correctLIindex => parseInt(correctLIindex));
        // check if correct
        const correct = checkedToInt.every(checked => CorrectLIstoInt.includes(checked)) && checkedToInt.length === correctLIindexes.length;

        // Feedback is driven by state and the .quiz--correct / .quiz--incorrect
        // and .quiz-result--* styles, not by editing the DOM directly: the card's
        // gradient background hid inline background colors, and rewriting the
        // React-managed button's innerHTML broke its ripple.
        setResult(correct ? 'correct' : 'incorrect');
        setAttempt(n => n + 1);
    };

    // if at least one item is correct, it's a quiz
    const isQuiz = lis?.some(li => li.correct);
    if (!isQuiz) {
        return (<ul>{children}</ul>);
    }

    return (
        <div className={`quiz${result ? ` quiz--${result}` : ''}`}>
            <form onSubmit={onSubmit} className="quiz-form">
                <FormControl component="fieldset">
                    <FormLabel component="legend" className="quiz-label">Quiz</FormLabel>
                    {lis.map(li => (
                        <FormControlLabel
                            key={li.index}
                            value={String(li.index)}
                            control={<Checkbox className="quiz-checkbox" />}
                            label={li.li}
                            className="quiz-option"
                            disabled={disabled}
                        />
                    ))}
                </FormControl>
                {!disabled && (
                    <Button type="submit" className='quiz-submit'>
                        Check my answer
                    </Button>
                )}
            </form>
            {/* Always mounted so screen readers announce the message when it changes */}
            <div aria-live="polite">
                {result === 'correct' && (
                    <p key={attempt} className="quiz-result quiz-result--correct">Correct!</p>
                )}
                {result === 'incorrect' && (
                    <p key={attempt} className="quiz-result quiz-result--incorrect">Not quite. Try again.</p>
                )}
            </div>
        </div>
    );
}
