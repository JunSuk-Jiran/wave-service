---
name: component-guide
description: React 컴포넌트 생성, TSX 파일 구조 설계, Props interface 정의, useState/useEffect/핸들러 순서 배치, export default 패턴 작업 시 참조. 새 컴포넌트 파일을 만들거나 기존 컴포넌트의 구조를 수정할 때 반드시 확인할 것.
---

# 컴포넌트 규칙

## TSX 파일 구조

반드시 아래 순서를 따름: Props 인터페이스 -> 컴포넌트 선언 -> export default

> 이 순서는 파일을 위에서 아래로 읽을 때 "이 컴포넌트가 뭘 받는지(Props) → 뭘 하는지(구현) → 어떻게 쓰는지(export)"가 자연스럽게 이어지도록 설계된 것이다.

```tsx
interface Props {
  title: string
  onSubmit: (value: string) => void
}

const MyComponent = ({ title, onSubmit }: Props) => {
  // 상수/타입
  const MAX_LENGTH = 100

  // React 제공 변수
  const navigate = useNavigate()
  const { id } = useParams({ from: '/companies/$id' })

  // Jotai 변수
  const [user] = useAtom(userAtom)

  // 일반 state
  const [value, setValue] = useState('')

  // 파생값
  const isValid = useMemo(() => value.length <= MAX_LENGTH, [value])

  // 핸들러
  const handleSubmit = () => {
    onSubmit(value)
  }

  // effect
  useEffect(() => {
    // ...
  }, [])

  // JSX
  return <div>{title}</div>
}

export default MyComponent
```

## 컴포넌트 내부 코드 순서

```
상수/타입 -> state/hook -> 파생값(useMemo) -> 핸들러 -> effect -> JSX
```

> 데이터 흐름(외부 입력 → 내부 상태 → 파생값 → 액션 → 부수효과 → 렌더링)을 코드 순서가 그대로 반영한다. 이 순서를 따르면 "이 변수가 어디서 왔는지" 찾을 때 항상 위쪽만 보면 된다.

## 변수 선언 순서

```
React 제공 변수(useParams, useNavigate 등) -> Jotai 변수(useAtom) -> 일반 state(useState)
```

## 기타 규칙

- Props 타입은 항상 같은 파일에 `interface Props`로 선언 (별도 타입 파일 금지) — 타입 정의와 사용처가 떨어져 있으면 Props 변경 시 한쪽 수정을 누락할 확률이 높아진다
- 관련 state 필드(예: form value + validation)는 하나의 객체 state로 관리, 라이프사이클이 다를 때만 분리
- 불필요한 조건 변수 지양 (`isDepartmentSelected` 같은 trivial alias 대신 인라인 조건 사용)
- 관련 변수는 인접한 줄에 그룹핑
