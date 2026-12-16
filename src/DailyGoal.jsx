
import { Card, Button, ProgressBar } from 'react-bootstrap';
import { Link } from 'react-router-dom';


function DailyGoal({
  minutesWalked,
  dailyGoal,
  walkDuration,
  logWalk,
  undoWalk,
  lastWalk,
  busy,
  saveMessage
}) {
  return (
    <Card className="goal-card">
      <Card.Body>
        <h4>Daily walking goal</h4>

        <h2>{minutesWalked} / {dailyGoal} min</h2>

        <ProgressBar
          variant="success"
          now={Math.min((minutesWalked / dailyGoal) * 100, 100)}
          className="mb-3"
        />

        <p>
          {minutesWalked >= dailyGoal
            ? 'Congratulations! You reached your daily goal!'
            : 'Keep moving towards your daily goal!'}
        </p>

        <div className="d-flex flex-wrap gap-2">
          <Button
            variant="success"
            onClick={logWalk}
            disabled={busy}
          >
            Log {walkDuration} min walk
          </Button>

          <Button
            variant="outline-secondary"
            onClick={undoWalk}
            disabled={lastWalk === 0 || busy}
          >
            Undo last walk
          </Button>
        </div>

        <p className="mt-2">
          <Link to="/preferences">Edit daily goal</Link>
        </p>

        {saveMessage && <small>{saveMessage}</small>}
      </Card.Body>
    </Card>
  );
}

export default DailyGoal;
