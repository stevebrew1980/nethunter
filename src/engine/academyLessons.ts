import { BEGINNER_LESSONS as BASE_BEGINNER } from './academyLessonsBeginner';
import {
  FTP_MYSQL_ADVANCED_LESSONS,
  FTP_MYSQL_BEGINNER_LESSONS,
  FTP_MYSQL_INTERMEDIATE_LESSONS,
} from './academyLessonsFtpMysql';
import {
  ADVANCED_LESSONS as BASE_ADVANCED,
  INTERMEDIATE_LESSONS as BASE_INTERMEDIATE,
} from './academyLessonsPro';
import type { AcademyLesson } from './academyTypes';

export const BEGINNER_LESSONS: AcademyLesson[] = [
  ...BASE_BEGINNER,
  ...FTP_MYSQL_BEGINNER_LESSONS,
];

export const INTERMEDIATE_LESSONS: AcademyLesson[] = [
  ...BASE_INTERMEDIATE,
  ...FTP_MYSQL_INTERMEDIATE_LESSONS,
];

export const ADVANCED_LESSONS: AcademyLesson[] = [
  ...BASE_ADVANCED,
  ...FTP_MYSQL_ADVANCED_LESSONS,
];

export const ACADEMY_LESSONS: AcademyLesson[] = [
  ...BEGINNER_LESSONS,
  ...INTERMEDIATE_LESSONS,
  ...ADVANCED_LESSONS,
];
