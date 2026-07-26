#pragma once

#ifndef FEEDER_BENCH_S3
#define FEEDER_BENCH_S3 0
#endif

namespace feeder {

constexpr bool sensorSourceIsReady(bool sensorHealthy) {
#if FEEDER_BENCH_S3
  return true;
#else
  return sensorHealthy;
#endif
}

constexpr bool canStartFeedCommand(bool sensorHealthy) {
  return sensorSourceIsReady(sensorHealthy);
}

constexpr bool canStartCleanCommand(bool sensorHealthy) {
  return sensorSourceIsReady(sensorHealthy);
}

}  // namespace feeder
