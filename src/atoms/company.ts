import { atom } from 'jotai'
import type { Company, CompanyDetail } from '@/types/company'

/** 회사 목록 캐시 — CompanyListPage에서 fetch 후 저장, CompanyDetailPage에서 재사용 */
export const companiesAtom = atom<Company[]>([])

/** 선택된 회사 상세 정보 — CompanyDetailPage에서 상세 API 응답 저장 */
export const selectedCompanyAtom = atom<CompanyDetail | null>(null)
