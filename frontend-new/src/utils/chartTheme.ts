import { Theme } from '@nivo/core';

export const chartTheme: Theme = {
  background: 'transparent',
  text: {
    fill: '#ffffff',
    fontSize: 11,
  },
  axis: {
    domain: {
      line: {
        stroke: '#777777',
        strokeWidth: 1
      }
    },
    legend: {
      text: {
        fontSize: 12,
        fill: '#ffffff'
      }
    },
    ticks: {
      line: {
        stroke: '#777777',
        strokeWidth: 1
      },
      text: {
        fontSize: 11,
        fill: '#ffffff'
      }
    }
  },
  grid: {
    line: {
      stroke: '#dddddd',
      strokeWidth: 1
    }
  },
  legends: {
    text: {
      fontSize: 11,
      fill: '#ffffff'
    },
    ticks: {
      line: {},
      text: {
        fontSize: 10,
        fill: '#ffffff'
      }
    }
  },
  annotations: {
    text: {
      fontSize: 13,
      fill: '#ffffff',
      outlineWidth: 2,
      outlineColor: '#ffffff',
      outlineOpacity: 1
    },
    link: {
      stroke: '#ffffff',
      strokeWidth: 1,
      outlineWidth: 2,
      outlineColor: '#ffffff',
      outlineOpacity: 1
    },
    outline: {
      stroke: '#ffffff',
      strokeWidth: 2,
      outlineWidth: 2,
      outlineColor: '#ffffff',
      outlineOpacity: 1
    },
    symbol: {
      fill: '#ffffff',
      outlineWidth: 2,
      outlineColor: '#ffffff',
      outlineOpacity: 1
    }
  },
  tooltip: {
    container: {
      background: '#333333',
      color: '#ffffff',
      fontSize: 12
    }
  }
};
