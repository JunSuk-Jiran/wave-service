import { atom } from 'jotai'
import type { Company } from '@/types/company'

/** 회사 목록 캐시 — CompanyListPage에서 fetch 후 저장, CompanyDetailPage에서 재사용 */
export const companiesAtom = atom<Company[]>([])
