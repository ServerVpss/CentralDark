const COLOR_BY_STATE = Object.freeze({healthy: 'green', stopped: 'red', degraded: 'yellow', unknown: 'gray'});

export function getDkeSidebarIndicator({type, legacyStats, composeState}) {
  if (type === 'compose') {
    if (!composeState || !COLOR_BY_STATE[composeState.state]) return {color: 'gray', label: 'Unknown', tooltip: undefined};
    const {state, runtime, health, availability, counts} = composeState;
    return {
      color: COLOR_BY_STATE[state],
      label: state[0].toUpperCase() + state.slice(1),
      tooltip: `${state} — runtime=${runtime}, health=${health}, availability=${availability}, running ${counts.active}/${counts.expected}`,
    };
  }
  if (!legacyStats) return {color: 'gray', label: 'Unknown', tooltip: undefined};
  const {actual, desired} = legacyStats;
  const color = desired === 0 ? 'red' : actual < desired ? 'yellow' : actual === desired ? 'green' : 'gray';
  return {color, label: 'Running', tooltip: `Running ${actual} / ${desired}`};
}
