import React, { useEffect, useMemo, useRef, useState, Suspense, lazy } from 'react';
import './PackageDetailsPage.css';
import { getDiagnosticPackageDetail, getDiagnosticPackageTests } from '../../services/diagnosticPackagesService';
import { getComplimentaryConsultationContent } from '../../utils/complimentaryConsultation';
import { mapHealthAreasForDisplay, resolveParameterGroupIconSrc } from '../../utils/healthAreasCovered';
import medicalInsightsIcon from '../../images/medicalinsights_D+N.svg';
import guidanceIcon from '../../images/Guidance_D+N.svg';

// PatientSelectionOverlay is only mounted when user opens the booking sheet — defer its ~14 KiB chunk.
const PatientSelectionOverlay = lazy(() => import('../../components/PatientSelectionOverlay'));

const TABS = [
  { key: 'home', label: 'Home' },
  { key: 'about', label: 'About' },
  { key: 'why', label: 'Why' },
  { key: 'parameters', label: 'Parameters' },
  { key: 'samples', label: 'Samples' },
  { key: 'preparation', label: 'Preparation' },
  { key: 'faq', label: "FAQ's" },
];

const HomeTabIconInactive = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M2.6684 13.4855H5.33507V9.422C5.33507 9.19174 5.4204 8.99886 5.59107 8.84336C5.76173 8.68787 5.9727 8.60985 6.22396 8.60931H9.77951C10.0314 8.60931 10.2426 8.68732 10.4133 8.84336C10.584 8.9994 10.669 9.19228 10.6684 9.422V13.4855H13.3351V6.17121L8.00173 2.51407L2.6684 6.17121V13.4855ZM0.890625 13.4855V6.17121C0.890625 5.91386 0.953736 5.67005 1.07996 5.43978C1.20618 5.20952 1.38011 5.01989 1.60174 4.87089L6.93507 1.21375C7.24618 0.997032 7.60173 0.888672 8.00173 0.888672C8.40173 0.888672 8.75729 0.997032 9.0684 1.21375L14.4017 4.87089C14.624 5.01989 14.7982 5.20952 14.9244 5.43978C15.0506 5.67005 15.1134 5.91386 15.1128 6.17121V13.4855C15.1128 13.9325 14.9386 14.3153 14.5902 14.6338C14.2417 14.9524 13.8234 15.1114 13.3351 15.1109H9.77951C9.52766 15.1109 9.3167 15.0329 9.14662 14.8768C8.97655 14.7208 8.89122 14.5279 8.89062 14.2982V10.2347H7.11285V14.2982C7.11285 14.5285 7.02751 14.7216 6.85685 14.8776C6.68618 15.0337 6.47522 15.1114 6.22396 15.1109H2.6684C2.17951 15.1109 1.76114 14.9519 1.41329 14.6338C1.06544 14.3158 0.891218 13.933 0.890625 13.4855Z" fill="#999999"/>
  </svg>
);

const HomeTabIconActive = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M1.14453 13.29V6.23694C1.14453 5.98878 1.20539 5.75368 1.3271 5.53164C1.44882 5.3096 1.61653 5.12674 1.83025 4.98307L6.9731 1.45654C7.2731 1.24756 7.61596 1.14307 8.00167 1.14307C8.38739 1.14307 8.73024 1.24756 9.03024 1.45654L14.1731 4.98307C14.3874 5.12674 14.5554 5.3096 14.6771 5.53164C14.7988 5.75368 14.8594 5.98878 14.8588 6.23694V13.29C14.8588 13.721 14.6908 14.0901 14.3548 14.3973C14.0188 14.7045 13.6154 14.8579 13.1445 14.8573H10.5731C10.3302 14.8573 10.1268 14.7821 9.96282 14.6317C9.79882 14.4812 9.71653 14.2952 9.71596 14.0737V10.1553C9.71596 9.93327 9.63367 9.74728 9.4691 9.59733C9.30453 9.44739 9.1011 9.37216 8.85882 9.37164H7.14453C6.90167 9.37164 6.69824 9.44687 6.53424 9.59733C6.37024 9.7478 6.28796 9.93379 6.28739 10.1553V14.0737C6.28739 14.2957 6.2051 14.482 6.04053 14.6324C5.87596 14.7829 5.67253 14.8579 5.43024 14.8573H2.85882C2.38739 14.8573 1.98396 14.704 1.64853 14.3973C1.3131 14.0907 1.1451 13.7215 1.14453 13.29Z" fill="white"/>
  </svg>
);

const DETAIL_CARDS = [
  {
    id: 'tests',
    small: 'Tests Included',
    big: '150 Parameters',
    variant: 'pink',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <path d="M15.7483 5.25L5.11333 15.885C4.28344 16.7057 2.9466 16.7024 2.12083 15.8775C1.29306 15.0488 1.29306 13.7062 2.12083 12.8775L12.7483 2.25M11.9983 1.5L16.4983 6M8.99833 12H2.99833" stroke="#CCCCCC" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
  {
    id: 'samples',
    small: 'Samples Needed',
    big: 'Blood & Urine',
    variant: 'green',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="12" height="16" viewBox="0 0 12 16" fill="none" aria-hidden="true">
        <path d="M6 15C8.89755 15 11.25 12.6476 11.25 9.75C11.25 8.25 10.5 6.825 9 5.625C7.5 4.425 6.375 2.625 6 0.75C5.625 2.625 4.5 4.425 3 5.625C1.5 6.825 0.75 8.25 0.75 9.75C0.75 12.6476 3.10245 15 6 15" stroke="#CCCCCC" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
  {
    id: 'prep',
    small: 'Preparation',
    big: '-',
    variant: 'blue',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <path d="M1.5 9C1.5 13.1394 4.86064 16.5 9 16.5C13.1394 16.5 16.5 13.1394 16.5 9C16.5 4.86064 13.1394 1.5 9 1.5C4.86064 1.5 1.5 4.86064 1.5 9V9" stroke="#CCCCCC" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M9 4.5V9L12 10.5" stroke="#CCCCCC" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
];

const ArrowIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="8" height="12" viewBox="0 0 8 12" fill="none" aria-hidden="true">
    <path d="M0.765298 10.7501L6.79252 5.74121L0.750564 0.750102" stroke="#CCCCCC" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const MetaGenderIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M1.33594 8.00016C1.33594 11.6796 4.32317 14.6668 8.0026 14.6668C11.682 14.6668 14.6693 11.6796 14.6693 8.00016C14.6693 4.32073 11.682 1.3335 8.0026 1.3335C4.32317 1.3335 1.33594 4.32073 1.33594 8.00016V8.00016" stroke="#9A9A9A" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M6 6.66699C6 7.77082 6.89617 8.66699 8 8.66699C9.10383 8.66699 10 7.77082 10 6.66699C10 5.56316 9.10383 4.66699 8 4.66699C6.89617 4.66699 6 5.56316 6 6.66699V6.66699" stroke="#9A9A9A" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M4.66797 13.7748V12.6668C4.66797 11.9309 5.26542 11.3335 6.0013 11.3335H10.0013C10.7372 11.3335 11.3346 11.9309 11.3346 12.6668V13.7748" stroke="#9A9A9A" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const MetaClockIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <g clipPath="url(#clip0_2583_4715)">
      <path d="M14.3673 8.00016C14.3673 9.75686 13.6556 11.3503 12.5029 12.503L11.102 11.1022L10.449 10.6124L8 8.16343V4.40832V3.592V1.63281C11.5166 1.63281 14.3673 4.48359 14.3673 8.00016Z" fill="#9A9A9A"/>
      <path d="M12.5045 12.503C13.6572 11.3503 14.3689 9.75683 14.3689 8.00013C14.3689 4.48356 11.5182 1.63278 8.0016 1.63278C6.15993 1.63278 4.50112 2.41339 3.3388 3.66403C2.28078 4.8002 1.63425 6.32506 1.63425 8.00013C1.63425 9.71442 2.31346 11.2753 3.42044 12.4182C4.57622 13.6197 6.20248 14.3675 8.0016 14.3675C9.7583 14.3675 11.3517 13.6557 12.5045 12.503ZM8.0016 0.32666C12.2401 0.32666 15.6751 3.7616 15.6751 8.00013C15.6751 12.2387 12.2401 15.6736 8.0016 15.6736C3.76323 15.6736 0.328125 12.2387 0.328125 8.00013C0.328125 3.7616 3.76323 0.32666 8.0016 0.32666Z" fill="#9A9A9A"/>
      <path d="M8.00247 1.30615C7.05586 1.30615 6.14112 1.49956 5.28361 1.88098C4.45485 2.24963 3.72035 2.77469 3.10072 3.4414C1.94507 4.68241 1.30859 6.30139 1.30859 8.00003C1.30859 9.74514 1.9756 11.3948 3.18598 12.6444C3.8025 13.2854 4.5274 13.7895 5.34053 14.1428C6.18219 14.5085 7.0778 14.6939 8.00247 14.6939C9.79108 14.6939 11.4723 13.9978 12.7362 12.7338C14.0003 11.4698 14.6964 9.78863 14.6964 8.00003C14.6964 4.30903 11.6935 1.30615 8.00247 1.30615ZM3.88453 12.4165L4.96806 11.3329L4.50624 10.8712L3.43153 11.9459C2.55245 10.9334 2.04198 9.66893 1.9706 8.32656H3.59431V7.6735H1.9707C2.04019 6.37339 2.52361 5.14001 3.35506 4.14096L4.50628 5.29214L4.96806 4.83033L3.79891 3.66132C4.30957 3.16519 4.897 2.76767 5.54902 2.47765C6.22347 2.17763 6.93752 2.00669 7.67594 1.96783V3.59187H8.329V1.9681C9.78997 2.04633 11.1145 2.64617 12.1198 3.58413L10.8736 4.83033L11.3354 5.29214L12.5731 4.05446C13.4222 5.0367 13.9606 6.29443 14.0344 7.6735H12.4106V8.32656H14.0344C13.9613 9.70952 13.4246 11.0057 12.4991 12.0348L11.3354 10.8711L10.8736 11.333L12.0372 12.4966C11.0082 13.4222 9.71196 13.9589 8.329 14.032V12.4082H7.67594V14.0321C6.25135 13.9571 4.92554 13.3924 3.88453 12.4165Z" fill="#9A9A9A"/>
      <path d="M10.2204 10.8432L10.6822 10.3814L8.32884 8.02802V4.4082H7.67578V8.16331C7.67578 8.2499 7.7102 8.33294 7.77142 8.3942L10.2204 10.8432Z" fill="#9A9A9A"/>
    </g>
    <defs>
      <clipPath id="clip0_2583_4715">
        <rect width="16" height="16" fill="white"/>
      </clipPath>
    </defs>
  </svg>
);

const MetaPeopleIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M10.6654 14.0001V12.6668C10.6654 11.195 9.47047 10.0001 7.9987 10.0001H3.9987C2.52692 10.0001 1.33203 11.195 1.33203 12.6668V14.0001M10.6654 2.08545C11.8415 2.39036 12.6628 3.45176 12.6628 4.66678C12.6628 5.8818 11.8415 6.94321 10.6654 7.24812M14.6654 14.0001V12.6668C14.6645 11.4515 13.842 10.3906 12.6654 10.0868" stroke="#9A9A9A" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M3.33203 4.66667C3.33203 6.13844 4.52692 7.33333 5.9987 7.33333C7.47047 7.33333 8.66536 6.13844 8.66536 4.66667C8.66536 3.19489 7.47047 2 5.9987 2C4.52692 2 3.33203 3.19489 3.33203 4.66667H3.33203" stroke="#9A9A9A" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const SwipeSideIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M7.33333 11.3332L4 7.99984L7.33333 4.6665M12 11.3332L8.66667 7.99984L12 4.6665" stroke="#9A9A9A" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const ComplimentaryTopPillIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M8.99238 2.44343C8.86732 2.30376 8.71421 2.19203 8.54305 2.11554C8.37189 2.03905 8.18652 1.99951 7.99905 1.99951C7.81157 1.99951 7.6262 2.03905 7.45504 2.11554C7.28388 2.19203 7.13077 2.30376 7.00571 2.44343L6.53905 2.96476C6.40567 3.11376 6.24049 3.23085 6.05574 3.30736C5.87098 3.38387 5.67138 3.41784 5.47171 3.40676L4.77171 3.36809C4.58448 3.35777 4.39718 3.38706 4.22204 3.45404C4.0469 3.52102 3.88785 3.6242 3.75529 3.75682C3.62273 3.88944 3.51963 4.04854 3.45273 4.22371C3.38583 4.39889 3.35664 4.5862 3.36705 4.77343L3.40571 5.47276C3.41669 5.67231 3.38267 5.87178 3.30616 6.05642C3.22965 6.24105 3.11262 6.40612 2.96371 6.53943L2.44238 7.00609C2.3026 7.13115 2.19078 7.2843 2.11422 7.45552C2.03766 7.62675 1.99809 7.8122 1.99809 7.99976C1.99809 8.18732 2.03766 8.37277 2.11422 8.54399C2.19078 8.71522 2.3026 8.86836 2.44238 8.99343L2.96371 9.46009C3.11271 9.59347 3.2298 9.75865 3.30631 9.9434C3.38282 10.1282 3.41679 10.3278 3.40571 10.5274L3.36705 11.2274C3.35673 11.4147 3.38601 11.602 3.45299 11.7771C3.51998 11.9522 3.62315 12.1113 3.75577 12.2438C3.8884 12.3764 4.04749 12.4795 4.22267 12.5464C4.39784 12.6133 4.58515 12.6425 4.77238 12.6321L5.47171 12.5934C5.67127 12.5824 5.87074 12.6165 6.05537 12.693C6.24001 12.7695 6.40508 12.8865 6.53838 13.0354L7.00505 13.5568C7.13011 13.6965 7.28325 13.8084 7.45448 13.8849C7.6257 13.9615 7.81115 14.001 7.99871 14.001C8.18627 14.001 8.37172 13.9615 8.54295 13.8849C8.71417 13.8084 8.86732 13.6965 8.99238 13.5568L9.45905 13.0354C9.59242 12.8864 9.7576 12.7693 9.94236 12.6928C10.1271 12.6163 10.3267 12.5823 10.5264 12.5934L11.2264 12.6321C11.4136 12.6424 11.6009 12.6131 11.7761 12.5461C11.9512 12.4792 12.1102 12.376 12.2428 12.2434C12.3754 12.1107 12.4785 11.9516 12.5454 11.7765C12.6123 11.6013 12.6415 11.414 12.631 11.2268L12.5924 10.5274C12.5814 10.3279 12.6154 10.1284 12.6919 9.94377C12.7684 9.75913 12.8855 9.59406 13.0344 9.46076L13.5557 8.99409C13.6955 8.86903 13.8073 8.71588 13.8839 8.54466C13.9604 8.37344 14 8.18799 14 8.00043C14 7.81287 13.9604 7.62742 13.8839 7.45619C13.8073 7.28497 13.6955 7.13182 13.5557 7.00676L13.0344 6.54009C12.8854 6.40672 12.7683 6.24154 12.6918 6.05678C12.6153 5.87202 12.5813 5.67242 12.5924 5.47276L12.631 4.77276C12.6413 4.58558 12.6119 4.39836 12.5449 4.22329C12.4779 4.04823 12.3747 3.88927 12.2421 3.75678C12.1094 3.62429 11.9504 3.52126 11.7753 3.4544C11.6001 3.38754 11.4129 3.35836 11.2257 3.36876L10.5264 3.40743C10.3268 3.4184 10.1274 3.38438 9.94272 3.30788C9.75809 3.23137 9.59302 3.11433 9.45971 2.96543L8.99238 2.44343Z" stroke="white" strokeWidth="1.33333"/>
    <path d="M9.66406 6.3335H9.6574V6.34016H9.66406V6.3335ZM6.33073 9.66683H6.32406V9.6735H6.33073V9.66683Z" stroke="white" strokeWidth="2" strokeLinejoin="round"/>
    <path d="M6 6L10 10" stroke="white" strokeWidth="1.33333" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const ComplimentarySparkleIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <g clipPath="url(#clip0_4458_7590)">
      <path d="M6.42538 1.64127C6.47694 1.36518 6.71793 1.16504 6.99879 1.16504C7.27965 1.16504 7.52064 1.36518 7.57221 1.64127L8.18529 4.88344C8.2744 5.35517 8.64339 5.72416 9.11513 5.81327L12.3573 6.42635C12.6334 6.47792 12.8335 6.71891 12.8335 6.99977C12.8335 7.28063 12.6334 7.52162 12.3573 7.57319L9.11513 8.18627C8.64339 8.27538 8.2744 8.64437 8.18529 9.1161L7.57221 12.3583C7.52064 12.6344 7.27965 12.8345 6.99879 12.8345C6.71793 12.8345 6.47694 12.6344 6.42538 12.3583L5.81229 9.1161C5.72318 8.64437 5.35419 8.27538 4.88246 8.18627L1.64029 7.57319C1.36421 7.52162 1.16406 7.28063 1.16406 6.99977C1.16406 6.71891 1.36421 6.47792 1.64029 6.42635L4.88246 5.81327C5.35419 5.72416 5.72318 5.35517 5.81229 4.88344L6.42538 1.64127M11.6655 1.16644V3.49977M12.8321 2.3331H10.4988" stroke="#90DF9E" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M1.16797 11.6667C1.16797 12.3106 1.69073 12.8333 2.33464 12.8333C2.97854 12.8333 3.5013 12.3106 3.5013 11.6667C3.5013 11.0228 2.97854 10.5 2.33464 10.5C1.69073 10.5 1.16797 11.0228 1.16797 11.6667H1.16797" stroke="#90DF9E" strokeWidth="1.16667" strokeLinecap="round" strokeLinejoin="round"/>
    </g>
    <defs>
      <clipPath id="clip0_4458_7590">
        <rect width="14" height="14" fill="white"/>
      </clipPath>
    </defs>
  </svg>
);

const ComplimentaryCallIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <g clipPath="url(#clip0_4458_7818)">
      <path d="M7.58464 1.1665C10.4822 1.1665 12.8346 3.51895 12.8346 6.4165M7.58464 3.49984C9.19439 3.49984 10.5013 4.80675 10.5013 6.4165M8.06997 9.6645C8.31813 9.77847 8.61214 9.70503 8.77755 9.48775L8.98464 9.2165C9.20497 8.92273 9.55075 8.74984 9.91797 8.74984H11.668C12.3119 8.74984 12.8346 9.2726 12.8346 9.9165V11.6665C12.8346 12.3104 12.3119 12.8332 11.668 12.8332C5.87286 12.8332 1.16797 8.12828 1.16797 2.33317C1.16797 1.68927 1.69073 1.1665 2.33464 1.1665H4.08464C4.72854 1.1665 5.2513 1.68927 5.2513 2.33317V4.08317C5.2513 4.45039 5.07841 4.79617 4.78464 5.0165L4.51164 5.22125C4.29083 5.38985 4.21956 5.69078 4.3413 5.9405C5.13853 7.55976 6.44972 8.8693 8.06997 9.6645" stroke="#90DF9E" strokeLinecap="round" strokeLinejoin="round"/>
    </g>
    <defs>
      <clipPath id="clip0_4458_7818">
        <rect width="14" height="14" fill="white"/>
      </clipPath>
    </defs>
  </svg>
);

const ComplimentaryDietIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <g clipPath="url(#clip0_4458_7820)">
      <path d="M7.01261 13.301C1.53861 13.301 -0.19039 11.599 0.80661 8.521H13.2186C14.2156 11.599 12.4866 13.301 7.01261 13.301Z" stroke="#90DF9E" strokeLinejoin="round"/>
      <path d="M4.23047 4.27881C5.33547 5.70381 5.72647 7.13981 5.88347 8.49381" stroke="#90DF9E" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M1.36591 8.51484C0.765907 7.23984 0.955907 5.76884 1.78891 5.04184C1.65831 4.85986 1.54451 4.6664 1.44891 4.46384C0.750907 2.98184 1.15391 1.32384 2.34891 0.759841C3.54691 0.195841 5.08291 0.939841 5.78091 2.42184C5.87824 2.63051 5.95491 2.84051 6.01091 3.05184C7.00291 2.88884 8.10291 3.47784 8.74591 4.54484L8.93291 4.90784" stroke="#90DF9E" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M7.65916 8.38888H12.9112C12.9932 8.09288 13.0345 7.76355 13.0352 7.40088C13.0352 5.64088 12.0452 4.65088 10.2852 4.65088C8.52516 4.65088 7.53516 5.64088 7.53516 7.40088C7.53516 7.76355 7.57649 8.09288 7.65916 8.38888Z" stroke="#90DF9E" strokeLinecap="round" strokeLinejoin="round"/>
    </g>
    <defs>
      <clipPath id="clip0_4458_7820">
        <rect width="14" height="14" fill="white"/>
      </clipPath>
    </defs>
  </svg>
);

const ComplimentaryReportIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <g clipPath="url(#clip0_4458_7826)">
      <path d="M3.4987 12.8332C2.8548 12.8332 2.33203 12.3104 2.33203 11.6665V2.33317C2.33203 1.68927 2.8548 1.16651 3.4987 1.16651H8.16536C8.53833 1.1659 8.89612 1.31414 9.15937 1.57834L11.2524 3.67134C11.5173 3.93468 11.666 4.29297 11.6654 4.66651V11.6665C11.6654 12.3104 11.1426 12.8332 10.4987 12.8332H3.4987" stroke="#90DF9E" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M8.16797 1.1665V4.08317C8.16797 4.40512 8.42935 4.6665 8.7513 4.6665H11.668M4.66797 10.4998V9.9165M7.0013 10.4998V6.99984M9.33464 10.4998V8.74984" stroke="#90DF9E" strokeLinecap="round" strokeLinejoin="round"/>
    </g>
    <defs>
      <clipPath id="clip0_4458_7826">
        <rect width="14" height="14" fill="white"/>
      </clipPath>
    </defs>
  </svg>
);

const ComplimentaryLifestyleIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <g clipPath="url(#clip0_4458_7830)">
      <path d="M12.8346 6.99984H11.388C10.864 6.99872 10.4036 7.34702 10.2621 7.8515L8.8913 12.7282C8.87315 12.7904 8.81612 12.8332 8.7513 12.8332C8.68649 12.8332 8.62945 12.7904 8.6113 12.7282L5.3913 1.2715C5.37315 1.20928 5.31612 1.1665 5.2513 1.1665C5.18649 1.1665 5.12945 1.20928 5.1113 1.2715L3.74047 6.14817C3.59959 6.65057 3.14225 6.99834 2.62047 6.99984H1.16797" stroke="#90DF9E" strokeLinecap="round" strokeLinejoin="round"/>
    </g>
    <defs>
      <clipPath id="clip0_4458_7830">
        <rect width="14" height="14" fill="white"/>
      </clipPath>
    </defs>
  </svg>
);

const COMPLIMENTARY_ITEM_ICONS = {
  call: ComplimentaryCallIcon,
  call_both: ComplimentaryCallIcon,
  diet: ComplimentaryDietIcon,
  report: ComplimentaryReportIcon,
  lifestyle: ComplimentaryLifestyleIcon,
  medical_insights: () => (
    <img src={medicalInsightsIcon} alt="" aria-hidden="true" className="package-details-page__complimentary-item-icon-image" />
  ),
  guidance: () => (
    <img src={guidanceIcon} alt="" aria-hidden="true" className="package-details-page__complimentary-item-icon-image" />
  ),
};

const ComplimentaryItemIcon = ({ iconKey }) => {
  const IconComponent = COMPLIMENTARY_ITEM_ICONS[iconKey];
  if (!IconComponent) {
    return null;
  }

  return (
    <span className="package-details-page__complimentary-item-icon" aria-hidden="true">
      <IconComponent />
    </span>
  );
};

const BIOMARKER_BENEFITS = [
  {
    title: 'Early Risk Detection',
    description: 'Detect risks years before their symptoms develop.',
  },
  {
    title: 'Deeper Than Standard Blood Tests',
    description: 'Identifies subtle patterns across multiple markers to reveal how your metabolism, organs, and hormones are truly functioning.',
  },
  {
    title: 'Personalized Health Intelligence',
    description: 'Helps you understand how your body responds to nutrition, lifestyle, and stress enabling personalized decisions that improve energy, longevity, and overall health.',
  },
];

const AI_SUGGESTED_TESTS = [
  {
    id: 'ai-liver-1',
    label: 'Liver Test',
    description: 'Your Liver markers were at high risk in previous Bio-AI Report',
  },
  {
    id: 'ai-liver-2',
    label: 'Liver Test',
    description: 'Your Liver markers were at high risk in previous Bio-AI Report',
  },
];

const AiSuggestedIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path d="M11.7004 12.3859L10.9621 14.9684C10.6854 15.935 9.31542 15.935 9.03875 14.9684L8.30125 12.3859C8.25456 12.2225 8.16701 12.0737 8.04686 11.9536C7.92672 11.8335 7.77795 11.7459 7.61458 11.6992L5.03208 10.9617C4.06542 10.6851 4.06542 9.31505 5.03208 9.03838L7.61458 8.30088C7.77795 8.25419 7.92672 8.16664 8.04686 8.0465C8.16701 7.92635 8.25456 7.77758 8.30125 7.61422L9.03875 5.03172C9.31542 4.06505 10.6854 4.06505 10.9621 5.03172L11.6996 7.61422C11.7463 7.77758 11.8338 7.92635 11.954 8.0465C12.0741 8.16664 12.2229 8.25419 12.3862 8.30088L14.9687 9.03838C15.9354 9.31505 15.9354 10.6851 14.9687 10.9617L12.3862 11.6992C12.2229 11.7459 12.0741 11.8335 11.954 11.9536C11.8338 12.0737 11.7463 12.2225 11.6996 12.3859M16.3087 16.43L15.9954 17.6867C15.9537 17.8551 15.7146 17.8551 15.6721 17.6867L15.3579 16.43C15.3506 16.4009 15.3354 16.3742 15.3142 16.353C15.2929 16.3317 15.2663 16.3166 15.2371 16.3092L13.9804 15.9951C13.8121 15.9534 13.8121 15.7142 13.9804 15.6717L15.2371 15.3576C15.2663 15.3502 15.2929 15.3351 15.3142 15.3138C15.3354 15.2925 15.3506 15.2659 15.3579 15.2367L15.6721 13.98C15.7137 13.8117 15.9529 13.8117 15.9954 13.98L16.3096 15.2367C16.3169 15.2659 16.3321 15.2925 16.3533 15.3138C16.3746 15.3351 16.4012 15.3502 16.4304 15.3576L17.6871 15.6717C17.8554 15.7134 17.8554 15.9526 17.6871 15.9951L16.4304 16.3092C16.4012 16.3166 16.3746 16.3317 16.3533 16.353C16.3321 16.3742 16.3161 16.4009 16.3087 16.43ZM4.64208 4.76338L4.32875 6.02005C4.28708 6.18838 4.04708 6.18838 4.00542 6.02005L3.69125 4.76338C3.68389 4.73421 3.66877 4.70758 3.6475 4.6863C3.62622 4.66503 3.59959 4.64991 3.57042 4.64255L2.31375 4.32838C2.14542 4.28672 2.14542 4.04672 2.31375 4.00505L3.57042 3.69088C3.59959 3.68352 3.62622 3.66841 3.6475 3.64713C3.66877 3.62586 3.68389 3.59922 3.69125 3.57005L4.00542 2.31338C4.04708 2.14505 4.28708 2.14505 4.32875 2.31338L4.64292 3.57005C4.65028 3.59922 4.66539 3.62586 4.68667 3.64713C4.70794 3.66841 4.73458 3.68352 4.76375 3.69088L6.02042 4.00505C6.18875 4.04672 6.18875 4.28672 6.02042 4.32838L4.76375 4.64255C4.73458 4.64991 4.70794 4.66503 4.68667 4.6863C4.66539 4.70758 4.64944 4.73421 4.64208 4.76338Z" stroke="url(#paint0_linear_2977_9794)" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
    <defs>
      <linearGradient id="paint0_linear_2977_9794" x1="10.0004" y1="2.18713" x2="10.0004" y2="17.813" gradientUnits="userSpaceOnUse">
        <stop stopColor="#435FF6"/>
        <stop offset="1" stopColor="#14AFAF"/>
      </linearGradient>
    </defs>
  </svg>
);

const FAQ_ITEMS = [
  {
    id: 'faq-water',
    question: 'Can I drink water during fasting?',
    answer: 'Yes, drink enough water to keep yourself hydrated. Avoid adding sweeteners or flavors to the water.',
  },
  {
    id: 'faq-vaccinated',
    question: 'Are the home collection staff vaccinated?',
    answer: 'Yes, all home collection staff follow strict safety protocols and are fully vaccinated as per policy.',
  },
  {
    id: 'faq-reports',
    question: 'How do I access my reports?',
    answer: 'Reports will be available in your profile under reports as soon as processing is completed.',
  },
];

const WHY_PACKAGE_POINTS = [
  'Gives you a complete picture of your health in one check.',
  'Detects lifestyle-related risks early, such as diabetes, cholesterol, and thyroid issues.',
  'Tracks vital organ health - liver, kidney, heart, and more.',
  'Helps spot vitamin or mineral deficiencies that affect energy and immunity.',
  'Supports timely prevention of common conditions like anemia and infections.',
  'Useful for regular monitoring if you already have a medical condition.',
  'Guides doctors to suggest the right lifestyle changes or treatment.',
];

const ABOUT_PACKAGE_COPY = [
  'This package offers a complete view of your health with tests for vital organs, sugar, cholesterol, vitamins, and minerals. Along with routine health checks, it measures biological age, metabolic age, and oxidative stress to show how your body is aging and coping with lifestyle choices.',
  'It helps detect hidden risks like diabetes, thyroid, heart, or liver issues at an early stage, while also highlighting deficiencies that affect energy and immunity. Regular use of this package supports disease prevention, better treatment planning, and overall well-being.',
];

const SAMPLE_ITEMS = [
  {
    id: 'blood',
    label: 'Blood',
    description: 'Our phlebotomist will draw a blood sample, typically from a vein in your inner elbow.',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path fillRule="evenodd" clipRule="evenodd" d="M12.6407 0.268341L15.7529 3.3764C15.9133 3.54218 16.002 3.76421 16 3.99467C15.998 4.22514 15.9054 4.4456 15.7422 4.60857C15.579 4.77153 15.3583 4.86398 15.1275 4.86598C14.8967 4.86798 14.6744 4.77939 14.5084 4.61927L13.2629 5.86214L14.8182 7.41617C14.9023 7.49726 14.9693 7.59425 15.0154 7.70149C15.0616 7.80872 15.0858 7.92406 15.0869 8.04077C15.0879 8.15748 15.0656 8.27323 15.0214 8.38125C14.9771 8.48927 14.9117 8.58741 14.8291 8.66994C14.7465 8.75247 14.6482 8.81774 14.54 8.86193C14.4319 8.90613 14.316 8.92837 14.1991 8.92735C14.0822 8.92634 13.9667 8.90209 13.8593 8.85603C13.752 8.80996 13.6548 8.743 13.5736 8.65905L12.9522 8.03761L7.97315 13.01C7.47799 13.5043 6.80649 13.782 6.10633 13.782C5.40616 13.782 4.73466 13.5043 4.2395 13.01L1.49162 15.7533C1.32562 15.9134 1.10329 16.002 0.872516 16C0.64174 15.998 0.420984 15.9055 0.257794 15.7426C0.0946046 15.5796 0.00203866 15.3591 3.32725e-05 15.1287C-0.00197211 14.8982 0.0867434 14.6762 0.247072 14.5104L2.99407 11.7671C2.74883 11.5222 2.55429 11.2315 2.42156 10.9116C2.28884 10.5916 2.22053 10.2487 2.22053 9.90236C2.22053 9.55603 2.28884 9.2131 2.42156 8.89315C2.55429 8.57319 2.74883 8.28248 2.99407 8.03761L7.97315 3.06524L7.35088 2.44381C7.26681 2.36272 7.19976 2.26573 7.15363 2.1585C7.1075 2.05126 7.08322 1.93592 7.08221 1.81921C7.08119 1.7025 7.10346 1.58675 7.14772 1.47873C7.19197 1.37071 7.25733 1.27257 7.33997 1.19004C7.42261 1.10751 7.52088 1.04224 7.62905 0.998048C7.73722 0.953852 7.85312 0.931612 7.96999 0.932627C8.08685 0.933641 8.20235 0.957889 8.30973 1.00395C8.41712 1.05002 8.51424 1.11698 8.59543 1.20093L10.1516 2.75409L11.3961 1.51121C11.312 1.43013 11.245 1.33314 11.1989 1.2259C11.1527 1.11866 11.1285 1.00332 11.1274 0.886614C11.1264 0.769904 11.1487 0.654161 11.193 0.546138C11.2372 0.438115 11.3026 0.339976 11.3852 0.257446C11.4678 0.174917 11.5661 0.10965 11.6743 0.0654543C11.7825 0.0212586 11.8984 -0.00098099 12.0152 3.31872e-05C12.1321 0.00104736 12.2476 0.025295 12.355 0.0713613C12.4624 0.117428 12.5595 0.18439 12.6407 0.268341ZM9.21771 4.30812L7.97315 5.55187L8.59543 6.17242C8.67721 6.25403 8.74209 6.35093 8.78637 6.45757C8.83064 6.56422 8.85346 6.67854 8.8535 6.79399C8.85354 6.90944 8.83081 7.02377 8.7866 7.13045C8.7424 7.23713 8.67759 7.33407 8.59587 7.41573C8.51415 7.4974 8.41713 7.56219 8.31033 7.60641C8.20354 7.65063 8.08907 7.67341 7.97347 7.67345C7.85786 7.67349 7.74337 7.65079 7.63655 7.60665C7.52973 7.56251 7.43265 7.49778 7.35088 7.41617L6.7286 6.79474L6.10633 7.41617L6.7286 8.03761C6.81267 8.11869 6.87972 8.21568 6.92585 8.32292C6.97198 8.43016 6.99626 8.5455 6.99727 8.66221C6.99829 8.77892 6.97602 8.89466 6.93176 9.00269C6.88751 9.11071 6.82215 9.20885 6.73951 9.29138C6.65687 9.37391 6.5586 9.43917 6.45043 9.48337C6.34226 9.52757 6.22636 9.5498 6.10949 9.54879C5.99263 9.54778 5.87713 9.52353 5.76975 9.47746C5.66236 9.4314 5.56524 9.36443 5.48405 9.28048L4.86177 8.65905L4.2395 9.28048C4.15766 9.36211 4.09274 9.45906 4.04845 9.56576C4.00416 9.67247 3.98136 9.78685 3.98136 9.90236C3.98136 10.0179 4.00416 10.1322 4.04845 10.239C4.09274 10.3457 4.15766 10.4426 4.2395 10.5242L5.48405 11.7671C5.64911 11.9319 5.87294 12.0245 6.10633 12.0245C6.33971 12.0245 6.56355 11.9319 6.7286 11.7671L11.7077 6.79474L9.21771 4.30812ZM12.6415 2.75409L11.3961 3.99784L12.0184 4.61927L13.2638 3.3764L12.6415 2.75409Z" fill="url(#paint0_linear_3045_15364)"/>
        <defs>
          <linearGradient id="paint0_linear_3045_15364" x1="0.5" y1="17" x2="16" y2="2.5" gradientUnits="userSpaceOnUse">
            <stop stopColor="#7C3AED" stopOpacity="0.7"/>
            <stop offset="1" stopColor="#0FB9A8"/>
          </linearGradient>
        </defs>
      </svg>
    ),
  },
  {
    id: 'urine',
    label: 'Urine',
    description: 'Our phlebotomist will provide a clean, sterile container for you to collect a urine sample',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path fillRule="evenodd" clipRule="evenodd" d="M0.390667 0.390667C0.140601 0.640657 7.55165e-05 0.97974 0 1.33333V3.55556H0.950222C0.950222 3.57511 0.950815 3.59482 0.952 3.61467L1.72267 15.1702C1.73766 15.3951 1.83752 15.6059 2.00205 15.76C2.16658 15.914 2.38349 15.9998 2.60889 16H12.9467C13.1721 15.9999 13.3892 15.9142 13.5538 15.7601C13.7184 15.6061 13.8183 15.3952 13.8333 15.1702L14.604 3.61467C14.6052 3.59499 14.6058 3.57527 14.6058 3.55556H16V1.33333C16.0006 1.07108 15.9237 0.814496 15.7788 0.595897C15.6339 0.377298 15.4276 0.206458 15.1858 0.104889C15.0215 0.0355669 14.845 -9.95365e-05 14.6667 2.08634e-07H1.33333C0.97974 7.57252e-05 0.640657 0.140601 0.390667 0.390667ZM13.7164 3.55556H1.83911L1.95778 5.33333H6.66667C6.90241 5.33333 7.12851 5.42698 7.2952 5.59368C7.4619 5.76038 7.55555 5.98647 7.55555 6.22222V7.11111H13.4796L13.7164 3.55556ZM2.27289 6.22222L2.61867 12.4444H6.66667V6.22222H2.27289ZM2.22222 2.53956H1.33333V1.016H2.22222V2.53956ZM4 1.016H3.11111V2.53956H4V1.016ZM5.77778 2.53956H4.88889V1.016H5.77778V2.53956ZM7.55555 1.016H6.66667V2.53956H7.55555V1.016ZM9.33333 2.53956H8.44444V1.016H9.33333V2.53956ZM11.1111 1.016H10.2222V2.53956H11.1111V1.016ZM12.8889 2.53956H12V1.016H12.8889V2.53956ZM14.6667 1.016H13.7778V2.53956H14.6667V1.016Z" fill="url(#paint0_linear_3045_15370)"/>
        <defs>
          <linearGradient id="paint0_linear_3045_15370" x1="0.5" y1="17" x2="16" y2="2.5" gradientUnits="userSpaceOnUse">
            <stop stopColor="#7C3AED" stopOpacity="0.7"/>
            <stop offset="1" stopColor="#0FB9A8"/>
          </linearGradient>
        </defs>
      </svg>
    ),
  },
];

const PREPARATION_GROUPS = [
  {
    id: 'blood',
    title: 'Blood',
    tone: 'teal',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M10 16L11.5 17.5M14 8L12.5 6.5M15 2C13.202 3.998 12.482 5.995 12.193 7.993M16.5 10.5L17.5 11.5M17 6L14.109 3.109M2 15C8.667 9 15.333 15 22 9M20 9L20.891 9.891M3.109 14.109L4 15M6.5 12.5L7.5 13.5M7 18L9.891 20.891M9 22C10.798 20.002 11.518 18.005 11.807 16.007" stroke="#55F0E6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    points: [
      'Follow the fasting instructions shared for your package. Only plain water is allowed.',
      'Skip iron or vitamin supplements for 24 hours before sample collection.',
      'Take regular medicines (like thyroid) unless your doctor tells you otherwise.',
      'Drink enough water so veins are easy to access.',
    ],
  },
  {
    id: 'urine',
    title: 'Urine',
    tone: 'violet',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M10 16L11.5 17.5M14 8L12.5 6.5M15 2C13.202 3.998 12.482 5.995 12.193 7.993M16.5 10.5L17.5 11.5M17 6L14.109 3.109M2 15C8.667 9 15.333 15 22 9M20 9L20.891 9.891M3.109 14.109L4 15M6.5 12.5L7.5 13.5M7 18L9.891 20.891M9 22C10.798 20.002 11.518 18.005 11.807 16.007" stroke="#7C3AED" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    points: [
      'Collect the first morning midstream urine (discard the first few drops, collect the middle stream).',
      'Use only the sterile container provided for collection.',
      'Ensure the area is clean before collecting the sample',
      'Submit the urine sample on the same day for accurate results.',
    ],
  },
];

const PARAMETER_GROUPS = [
  {
    id: 'liver',
    title: 'Liver Function',
    iconKey: 'Liver_HAC',
    items: ['Bilirubin', 'Albumin', 'SGOT', 'SGPT', 'ALP', ''],
    locked: false,
  },
  {
    id: 'kidney',
    title: 'Kidney Function',
    iconKey: 'Kidney_HAC',
    items: ['Creatinine', 'BUN', 'Uric Acid', 'Calcium', '', ''],
    locked: false,
  },
  {
    id: 'thyroid',
    title: 'Kidney Function',
    iconKey: 'thyroid_HAC',
    items: ['Creatinine', 'BUN', 'Uric Acid', 'Calcium', '', ''],
    locked: true,
  },
  {
    id: 'heart',
    title: 'Heart Function',
    iconKey: 'Heart_HAC',
    items: ['Troponin', 'CK-MB', 'LDH', 'Apo-A1', 'Apo-B', ''],
    locked: false,
  },
];

const MISSING_VALUE = '-';
const FALLBACK_BOOKINGS_COUNTS = [
  265, 684, 389, 367, 107, 336, 738, 610, 545, 689,
  426, 352, 731, 222, 913, 920, 742, 982, 561, 631,
];

const toGenderLabel = (value) => {
  const normalized = String(value || '').trim().toLowerCase();

  if (normalized === 'male') {
    return 'For men';
  }

  if (normalized === 'female') {
    return 'For women';
  }

  if (normalized === 'both') {
    return 'For men & women';
  }

  return MISSING_VALUE;
};

const extractReasonPoints = (reasons) => {
  if (!Array.isArray(reasons)) {
    return [];
  }

  return reasons
    .flatMap((reason) => String(reason?.reason_text || '').split('\n'))
    .map((point) => point.trim())
    .filter(Boolean);
};

const extractAboutParagraphs = (aboutText) => {
  return String(aboutText || '')
    .split('\n')
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
};

const SAMPLE_LABELS_BY_KEY = {
  blood: 'Blood',
  urine: 'Urine',
  both: 'Blood & Urine',
};

const SAMPLE_ITEM_IDS_BY_KEY = {
  blood: ['blood'],
  urine: ['urine'],
  both: ['blood', 'urine'],
};

const toSampleTextTokens = (value) => {
  if (Array.isArray(value)) {
    return value.flatMap((item) => toSampleTextTokens(item));
  }

  if (value && typeof value === 'object') {
    return Object.values(value).flatMap((item) => toSampleTextTokens(item));
  }

  const numericValue = Number(value);
  if (Number.isFinite(numericValue)) {
    // Handles common enum shapes from APIs.
    if (numericValue === 1) return ['blood'];
    if (numericValue === 2) return ['urine'];
    if (numericValue === 3) return ['blood', 'urine'];
  }

  return [String(value || '').trim().toLowerCase()];
};

const pickSampleKeyFromCandidates = (candidateValues) => {
  const normalized = candidateValues
    .flatMap((value) => toSampleTextTokens(value))
    .join(' ');

  const hasBlood = /\bblood\b/.test(normalized);
  const hasUrine = /\burine\b/.test(normalized);

  if (hasBlood && hasUrine) {
    return 'both';
  }
  if (hasBlood) {
    return 'blood';
  }
  if (hasUrine) {
    return 'urine';
  }

  return '';
};

const resolveSamplesRequiredKey = (source, packageTests) => {
  const samplesArrayCandidates = Array.isArray(source?.samples)
    ? source.samples.flatMap((sample) => [
      sample?.sample_type,
      sample?.type,
      sample?.name,
      sample?.sample,
    ])
    : [];
  const fromSamplesArray = pickSampleKeyFromCandidates(samplesArrayCandidates);
  if (fromSamplesArray) {
    return fromSamplesArray;
  }

  const sourceCandidates = [
    source?.samples_required,
    source?.sample_required,
    source?.sample_type,
    source?.sample_types,
    source?.specimen_type,
    source?.specimen_types,
    source?.sample,
  ];
  const sourceResolved = pickSampleKeyFromCandidates(sourceCandidates);
  if (sourceResolved) {
    return sourceResolved;
  }

  const testsRootCandidates = [
    packageTests?.samples_required,
    packageTests?.sample_required,
    packageTests?.sample_type,
    packageTests?.sample_types,
    packageTests?.specimen_type,
    packageTests?.specimen_types,
    packageTests?.sample,
  ];
  const testsRootResolved = pickSampleKeyFromCandidates(testsRootCandidates);
  if (testsRootResolved) {
    return testsRootResolved;
  }

  const groupAndTestCandidates = Array.isArray(packageTests?.groups)
    ? packageTests.groups.flatMap((group) => {
      const groupFields = [
        group?.samples_required,
        group?.sample_required,
        group?.sample_type,
        group?.sample_types,
        group?.specimen_type,
        group?.specimen_types,
        group?.sample,
      ];
      const tests = Array.isArray(group?.tests) ? group.tests : [];
      const testFields = tests.flatMap((test) => [
        test?.samples_required,
        test?.sample_required,
        test?.sample_type,
        test?.sample_types,
        test?.specimen_type,
        test?.specimen_types,
        test?.sample,
      ]);
      return [...groupFields, ...testFields];
    })
    : [];
  const groupOrTestResolved = pickSampleKeyFromCandidates(groupAndTestCandidates);
  if (groupOrTestResolved) {
    return groupOrTestResolved;
  }

  return 'both';
};

const formatCurrency = (value) => {
  const parsedValue = Number(value);

  if (!Number.isFinite(parsedValue) || parsedValue <= 0) {
    return MISSING_VALUE;
  }

  return `₹ ${parsedValue.toLocaleString('en-IN')}`;
};

const toTestGroupCards = (payload) => {
  const groups = Array.isArray(payload?.groups) ? payload.groups : [];

  const mapped = groups
    .map((group, index) => {
      const tests = Array.isArray(group?.tests) ? group.tests : [];
      const testNames = tests
        .map((test) => String(test?.test_name || test?.display_name || test?.name || '').trim())
        .filter(Boolean)
        .slice(0, 30);

      const title = String(group?.group_name || group?.name || '').trim();
      if (!title) {
        return null;
      }

      return {
        id: String(group?.group_id || group?.id || `group-${index}`),
        title,
        iconKey: String(
          group?.icon_key
          ?? group?.iconKey
          ?? group?.health_area_icon
          ?? group?.health_area_icon_key
          ?? group?.health_area
          ?? '',
        ).trim(),
        items: testNames,
        sortOrder: Number.isFinite(Number(group?.display_order)) ? Number(group.display_order) : Number.MAX_SAFE_INTEGER,
        fallbackOrder: index,
      };
    })
    .filter(Boolean)
    .sort((a, b) => {
      if (a.sortOrder !== b.sortOrder) {
        return a.sortOrder - b.sortOrder;
      }
      return a.fallbackOrder - b.fallbackOrder;
    });

  return mapped.map(({ id, title, iconKey, items }) => ({ id, title, iconKey, items }));
};

const reorderItemsForPillPacking = (items) => {
  const list = Array.isArray(items) ? items.filter(Boolean) : [];
  if (list.length <= 2) {
    return list;
  }

  // Mix long and short labels to reduce visible ragged gaps in wrapped rows.
  const sorted = list.slice().sort((a, b) => String(b).length - String(a).length);
  const packed = [];
  let left = 0;
  let right = sorted.length - 1;
  let pickLongest = true;

  while (left <= right) {
    if (pickLongest) {
      packed.push(sorted[left]);
      left += 1;
    } else {
      packed.push(sorted[right]);
      right -= 1;
    }
    pickLongest = !pickLongest;
  }

  return packed;
};

const resolvePackageHealthAreas = (isCustomReview, packageDetail, packageCard) => {
  if (isCustomReview) {
    return [];
  }

  const rawHealthAreas = packageDetail?.health_areas_covered
    ?? packageCard?.apiData?.health_areas_covered
    ?? packageCard?.health_areas_covered;

  return mapHealthAreasForDisplay(rawHealthAreas);
};

const toDiscountLabel = (discountPercent, price, originalPrice) => {
  const parsedDiscount = Number(discountPercent);
  if (Number.isFinite(parsedDiscount) && parsedDiscount > 0) {
    return `${Math.round(parsedDiscount)}% OFF`;
  }

  const current = Number(price);
  const original = Number(originalPrice);
  if (Number.isFinite(current) && Number.isFinite(original) && original > current && current > 0) {
    return `${Math.round(((original - current) / original) * 100)}% OFF`;
  }

  return MISSING_VALUE;
};

const PackageDetailsPage = ({ onBack, variant = 'default', profileName = 'User', packageId = null, packageCard = null, onCustomBookingConfirmed, hideBookBar = false }) => {
  const isCustomReview = variant === 'custom-review';
  const trimmedProfileName = String(profileName || '').trim() || 'User';
  const customPackageTitle = `${trimmedProfileName}'s Custom Package`;
  const [activeTab, setActiveTab] = useState('home');
  const [order, setOrder] = useState([0, 1, 2]);
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartX = useRef(0);
  const dragXRef = useRef(0);
  const didMoveRef = useRef(false);
  const swipeCount = useRef(0);
  const resetTimerRef = useRef(null);
  const [openFaqId, setOpenFaqId] = useState('faq-water');
  const [activeOverlay, setActiveOverlay] = useState('');
  const [packageDetail, setPackageDetail] = useState(null);
  const [packageTests, setPackageTests] = useState(null);
  const faqSectionRef = useRef(null);
  const biomarkerSectionRef = useRef(null);
  const biomarkerAnimationStartedRef = useRef(false);
  const biomarkerAnimationTimersRef = useRef([]);
  const [biomarkerStage, setBiomarkerStage] = useState(0);

  useEffect(() => {
    if (isCustomReview) {
      return undefined;
    }

    const clearAnimationTimers = () => {
      biomarkerAnimationTimersRef.current.forEach((timerId) => window.clearTimeout(timerId));
      biomarkerAnimationTimersRef.current = [];
    };

    const startBiomarkerAnimation = () => {
      if (biomarkerAnimationStartedRef.current) {
        return;
      }

      biomarkerAnimationStartedRef.current = true;
      setBiomarkerStage(1);

      [2, 3, 4, 5].forEach((stage, index) => {
        const timerId = window.setTimeout(() => {
          setBiomarkerStage(stage);
        }, (index + 1) * 260);

        biomarkerAnimationTimersRef.current.push(timerId);
      });
    };

    const sectionNode = biomarkerSectionRef.current;
    if (!sectionNode) {
      return () => {
        clearAnimationTimers();
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry?.isIntersecting) {
          startBiomarkerAnimation();
          observer.disconnect();
        }
      },
      {
        threshold: 0.35,
      },
    );

    observer.observe(sectionNode);

    return () => {
      observer.disconnect();
      clearAnimationTimers();
    };
  }, [isCustomReview]);

  useEffect(() => {
    if (isCustomReview) {
      setPackageDetail(null);
      setPackageTests(null);
      return;
    }

    const parsedPackageId = Number(packageId);
    if (!Number.isFinite(parsedPackageId) || parsedPackageId <= 0) {
      setPackageDetail(null);
      setPackageTests(null);
      return;
    }

    let mounted = true;

    const loadPackageDetail = async () => {
      try {
        const response = await getDiagnosticPackageDetail(parsedPackageId);
        if (mounted) {
          setPackageDetail(response);
        }
      } catch {
        if (mounted) {
          setPackageDetail(null);
        }
      }
    };

    const loadPackageTests = async () => {
      try {
        const response = await getDiagnosticPackageTests(parsedPackageId);
        if (mounted) {
          setPackageTests(response);
        }
      } catch {
        if (mounted) {
          setPackageTests(null);
        }
      }
    };

    loadPackageDetail();
    loadPackageTests();

    return () => {
      mounted = false;
    };
  }, [isCustomReview, packageId]);

  const healthAreas = useMemo(
    () => resolvePackageHealthAreas(isCustomReview, packageDetail, packageCard),
    [isCustomReview, packageCard, packageDetail],
  );

  const parameterGroups = useMemo(() => {
    const mappedHealthAreas = resolvePackageHealthAreas(isCustomReview, packageDetail, packageCard);
    const baseGroups = (() => {
      if (isCustomReview) {
        return PARAMETER_GROUPS;
      }

      const fromApi = toTestGroupCards(packageTests);
      return fromApi.length > 0 ? fromApi : PARAMETER_GROUPS;
    })();

    return baseGroups.map((group) => ({
      ...group,
      iconSrc: resolveParameterGroupIconSrc({
        title: group.title,
        iconKey: group.iconKey,
        healthAreas: mappedHealthAreas,
      }),
    }));
  }, [isCustomReview, packageTests, packageDetail, packageCard]);

  const packageTitle = useMemo(() => {
    if (isCustomReview) {
      return customPackageTitle;
    }

    const fromApi = String(packageDetail?.package_name || '').trim();
    if (fromApi) {
      return fromApi;
    }

    const fromCard = String(packageCard?.title || '').trim();
    if (fromCard) {
      return fromCard;
    }

    return MISSING_VALUE;
  }, [customPackageTitle, isCustomReview, packageCard, packageDetail]);

  const genderLabel = useMemo(() => {
    if (isCustomReview) {
      return 'For men & women';
    }

    return toGenderLabel(packageDetail?.gender_suitability);
  }, [isCustomReview, packageDetail]);

  const reportLabel = useMemo(() => {
    return 'Reports in 48-72 hours';
  }, []);

  const bookingsLabel = useMemo(() => {
    if (isCustomReview) {
      return '100k+ booked';
    }

    const count = Number(packageDetail?.bookings_count);
    if (!Number.isFinite(count) || count <= 0) {
      const packageNumericId = Number(
        packageDetail?.diagnostic_package_id
        || packageCard?.apiData?.diagnostic_package_id
        || packageCard?.id
        || packageId
        || 1
      );
      const fallbackIndex = Number.isFinite(packageNumericId) && packageNumericId > 0
        ? (Math.floor(packageNumericId) - 1) % FALLBACK_BOOKINGS_COUNTS.length
        : 0;
      return `${FALLBACK_BOOKINGS_COUNTS[fallbackIndex]} booked`;
    }

    return `${count} booked`;
  }, [isCustomReview, packageCard, packageDetail, packageId]);

  const detailCards = useMemo(() => {
    const testsCount = Number(packageDetail?.no_of_tests);
    const testsText = Number.isFinite(testsCount) && testsCount > 0 ? `${testsCount} Parameters` : MISSING_VALUE;
    const samplesRequiredKey = resolveSamplesRequiredKey(
      packageDetail || packageCard?.apiData || packageCard || {},
      packageTests,
    );

    return DETAIL_CARDS.map((card) => {
      if (card.id === 'tests' && !isCustomReview) {
        return {
          ...card,
          big: testsText,
        };
      }

      if (card.id === 'prep') {
        return {
          ...card,
          big: '10-12 hours Fasting',
        };
      }

      if (card.id === 'samples') {
        return {
          ...card,
          big: SAMPLE_LABELS_BY_KEY[samplesRequiredKey] || SAMPLE_LABELS_BY_KEY.both,
        };
      }

      return card;
    });
  }, [isCustomReview, packageCard, packageDetail, packageTests]);

  const sampleItemsToShow = useMemo(() => {
    const samplesRequiredKey = resolveSamplesRequiredKey(
      packageDetail || packageCard?.apiData || packageCard || {},
      packageTests,
    );
    const allowedSampleIds = new Set(SAMPLE_ITEM_IDS_BY_KEY[samplesRequiredKey] || SAMPLE_ITEM_IDS_BY_KEY.both);
    return SAMPLE_ITEMS.filter((item) => allowedSampleIds.has(item.id));
  }, [packageCard, packageDetail, packageTests]);

  const preparationGroupsToShow = useMemo(() => {
    const samplesRequiredKey = resolveSamplesRequiredKey(
      packageDetail || packageCard?.apiData || packageCard || {},
      packageTests,
    );
    const allowedSampleIds = new Set(SAMPLE_ITEM_IDS_BY_KEY[samplesRequiredKey] || SAMPLE_ITEM_IDS_BY_KEY.both);
    return PREPARATION_GROUPS.filter((group) => allowedSampleIds.has(group.id));
  }, [packageCard, packageDetail, packageTests]);

  const aboutParagraphs = useMemo(() => {
    if (isCustomReview) {
      return ABOUT_PACKAGE_COPY;
    }

    const parsed = extractAboutParagraphs(packageDetail?.about_text);
    return parsed.length > 0 ? parsed : [MISSING_VALUE];
  }, [isCustomReview, packageDetail]);

  const whyPackagePoints = useMemo(() => {
    if (isCustomReview) {
      return WHY_PACKAGE_POINTS;
    }

    const parsed = extractReasonPoints(packageDetail?.reasons);
    return parsed.length > 0 ? parsed : [MISSING_VALUE];
  }, [isCustomReview, packageDetail]);

  const testsOverlayTitle = useMemo(() => {
    const testsCount = Number(packageDetail?.no_of_tests);
    const value = Number.isFinite(testsCount) && testsCount > 0 ? String(testsCount) : MISSING_VALUE;
    return `Package includes ${value} tests`;
  }, [packageDetail]);

  const currentPriceText = useMemo(() => {
    if (isCustomReview) {
      return formatCurrency(packageCard?.pricing?.now);
    }

    return formatCurrency(packageDetail?.price);
  }, [isCustomReview, packageCard, packageDetail]);

  const oldPriceText = useMemo(() => {
    if (isCustomReview) {
      return formatCurrency(packageCard?.pricing?.old);
    }

    return formatCurrency(packageDetail?.original_price);
  }, [isCustomReview, packageCard, packageDetail]);

  const discountText = useMemo(() => {
    if (isCustomReview) {
      return String(packageCard?.pricing?.off || MISSING_VALUE);
    }

    return toDiscountLabel(
      packageDetail?.discount_percent,
      packageDetail?.price,
      packageDetail?.original_price,
    );
  }, [isCustomReview, packageCard, packageDetail]);

  const overlayInitialPackage = useMemo(() => {
    if (isCustomReview) {
      return null;
    }

    if (packageDetail && typeof packageDetail === 'object') {
      return packageDetail;
    }

    return packageCard || null;
  }, [isCustomReview, packageCard, packageDetail]);

  const complimentaryConsultation = useMemo(() => {
    const source = packageDetail || packageCard?.apiData || packageCard;
    return getComplimentaryConsultationContent(source);
  }, [packageCard, packageDetail]);

  const frontCardIndex = order[0];

  const slotByCardIndex = useMemo(() => {
    const map = {};
    order.forEach((cardIdx, slotIdx) => {
      map[cardIdx] = slotIdx;
    });
    return map;
  }, [order]);

  const doSwipeLeft = () => {
    setIsDragging(false);
    setDragX(0);

    setOrder((prev) => {
      const next = [prev[1], prev[2], prev[0]];
      return next;
    });

    swipeCount.current += 1;
    if (swipeCount.current >= DETAIL_CARDS.length) {
      swipeCount.current = 0;
      if (resetTimerRef.current) {
        window.clearTimeout(resetTimerRef.current);
      }
      resetTimerRef.current = window.setTimeout(() => {
        setOrder([0, 1, 2]);
      }, 160);
    }
  };

  const handlePointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) {
      return;
    }
    if (typeof event.currentTarget?.setPointerCapture === 'function') {
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    setIsDragging(true);
    dragStartX.current = event.clientX;
    dragXRef.current = 0;
    setDragX(0);
    didMoveRef.current = false;
  };

  const handlePointerMove = (event) => {
    if (!isDragging) {
      return;
    }

    const delta = event.clientX - dragStartX.current;
    if (Math.abs(delta) > 8) {
      didMoveRef.current = true;
    }
    dragXRef.current = delta;
    setDragX(delta);
  };

  const finishDrag = (event) => {
    if (typeof event?.currentTarget?.releasePointerCapture === 'function') {
      try {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
      } catch {
        // no-op: safe guard for browsers that throw on release edge-cases
      }
    }

    if (!isDragging) {
      return;
    }

    if (dragXRef.current <= -70) {
      doSwipeLeft();
      return;
    }

    setIsDragging(false);
    dragXRef.current = 0;
    setDragX(0);
  };

  const handlePointerUp = (event) => {
    finishDrag(event);
  };

  const handlePointerCancel = (event) => {
    finishDrag(event);
  };

  const handleTabClick = (tabKey) => {
    setActiveTab(tabKey);

    if (tabKey === 'faq') {
      setActiveOverlay('');
      if (faqSectionRef.current) {
        faqSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }

    if (tabKey === 'about') {
      setActiveOverlay('about');
      return;
    }

    if (tabKey === 'why') {
      setActiveOverlay('why');
      return;
    }

    if (tabKey === 'samples') {
      setActiveOverlay('samples');
      return;
    }

    if (tabKey === 'preparation') {
      setActiveOverlay('prep');
      return;
    }

    if (tabKey === 'parameters') {
      setActiveOverlay('tests');
      return;
    }

    setActiveOverlay('');
  };

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;

    if (activeOverlay) {
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [activeOverlay]);

  const handleCloseOverlay = () => {
    setActiveOverlay('');
    setActiveTab('home');
  };

  const handleHighlightCardClick = (cardId) => {
    if (didMoveRef.current) {
      return;
    }

    if (cardId === 'samples') {
      setActiveOverlay('samples');
      setActiveTab('samples');
      return;
    }

    if (cardId === 'prep') {
      setActiveOverlay('prep');
      setActiveTab('preparation');
      return;
    }

    if (cardId === 'tests') {
      setActiveOverlay('tests');
      setActiveTab('parameters');
    }
  };

  return (
    <div className="package-details-page">
      <div className="package-details-page__fixed-top">
        <header className="package-details-page__header">
          <div className="package-details-page__header-left">
            <button type="button" className="package-details-page__back-btn" onClick={onBack} aria-label="Go back">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <path d="M19 12H5M5 12L12 19M5 12L12 5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <h1 className="package-details-page__header-title">Package Details</h1>
          </div>
          <button type="button" className="package-details-page__cart-btn" aria-label="Open cart">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M17 18C17.5304 18 18.0391 18.2107 18.4142 18.5858C18.7893 18.9609 19 19.4696 19 20C19 20.5304 18.7893 21.0391 18.4142 21.4142C18.0391 21.7893 17.5304 22 17 22C16.4696 22 15.9609 21.7893 15.5858 21.4142C15.2107 21.0391 15 20.5304 15 20C15 18.89 15.89 18 17 18ZM1 2H4.27L5.21 4H20C20.2652 4 20.5196 4.10536 20.7071 4.29289C20.8946 4.48043 21 4.73478 21 5C21 5.17 20.95 5.34 20.88 5.5L17.3 11.97C16.96 12.58 16.3 13 15.55 13H8.1L7.2 14.63L7.17 14.75C7.17 14.8163 7.19634 14.8799 7.24322 14.9268C7.29011 14.9737 7.3537 15 7.42 15H19V17H7C6.46957 17 5.96086 16.7893 5.58579 16.4142C5.21071 16.0391 5 15.5304 5 15C5 14.65 5.09 14.32 5.24 14.04L6.6 11.59L3 4H1V2ZM7 18C7.53043 18 8.03914 18.2107 8.41421 18.5858C8.78929 18.9609 9 19.4696 9 20C9 20.5304 8.78929 21.0391 8.41421 21.4142C8.03914 21.7893 7.53043 22 7 22C6.46957 22 5.96086 21.7893 5.58579 21.4142C5.21071 21.0391 5 20.5304 5 20C5 18.89 5.89 18 7 18ZM16 11L18.78 6H6.14L8.5 11H16Z" fill="white"/>
            </svg>
          </button>
        </header>

        <section className="package-details-page__tabs" aria-label="Package detail sections">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              className={`package-details-page__tab${activeTab === tab.key ? ' is-active' : ''}`}
              onClick={() => handleTabClick(tab.key)}
              aria-label={tab.label}
            >
              {tab.key === 'home' ? (activeTab === 'home' ? <HomeTabIconActive /> : <HomeTabIconInactive />) : tab.label}
            </button>
          ))}
        </section>
      </div>

      <div className="package-details-page__content">
        {complimentaryConsultation ? (
        <div className="package-details-page__complimentary-top-pill">
          <ComplimentaryTopPillIcon />
          <span>{complimentaryConsultation.topPillLabel}</span>
        </div>
        ) : null}

        <section className="package-details-page__overview-box">
          <h2 className="package-details-page__pack-title">{packageTitle}</h2>

          <div className={`package-details-page__meta-row${isCustomReview ? ' package-details-page__meta-row--compact' : ''}`}>
            <div className="package-details-page__meta-item">
              <MetaGenderIcon />
              <span>{genderLabel}</span>
            </div>
            <div className="package-details-page__meta-item">
              <MetaClockIcon />
              <span>{reportLabel}</span>
            </div>
            <div className="package-details-page__meta-item">
              <MetaPeopleIcon />
              <span>{bookingsLabel}</span>
            </div>
          </div>
        </section>

        <h3 className="package-details-page__hood-title">What&apos;s Under the Hood</h3>

        <section className="package-details-page__stack-area" aria-label="Package highlights" data-tour="package-details-cards">
          {detailCards.map((card, idx) => {
            const slot = slotByCardIndex[idx];
            const isFront = idx === frontCardIndex;
            const slotClass = `slot-${slot}`;
            const draggingStyle = isFront
              ? {
                transform: `translateX(${dragX}px) rotate(${dragX * 0.06}deg)`,
                transition: isDragging ? 'none' : 'transform 260ms ease',
              }
              : undefined;

            return (
              <article
                key={card.id}
                className={`package-highlight-card package-highlight-card--${card.variant} ${slotClass} ${isFront ? 'is-front' : ''}`}
                style={draggingStyle}
                onPointerDown={isFront ? handlePointerDown : undefined}
                onPointerMove={isFront ? handlePointerMove : undefined}
                onPointerUp={isFront ? handlePointerUp : undefined}
                onPointerCancel={isFront ? handlePointerCancel : undefined}
                onLostPointerCapture={isFront ? handlePointerCancel : undefined}
                onDragStart={(event) => event.preventDefault()}
                onClick={() => handleHighlightCardClick(card.id)}
              >
                <div className="package-highlight-card__icon-box">{card.icon}</div>
                <div className="package-highlight-card__small">{card.small}</div>
                <div className="package-highlight-card__big">{card.big}</div>
                <div className="package-highlight-card__arrow"><ArrowIcon /></div>
              </article>
            );
          })}
        </section>

        <div className="package-details-page__swipe-hint">
          <SwipeSideIcon />
          <span>SWIPE TO EXPLORE</span>
          <SwipeSideIcon />
        </div>

        {healthAreas.length > 0 ? (
        <section className="package-details-page__areas-section" aria-label="Health areas covered">
          <h3 className="package-details-page__areas-title">Health Areas Covered</h3>
          <div className="package-details-page__areas-row">
            {healthAreas.map(({ id, label, iconSrc }) => (
              <div key={id} className="package-details-page__area-item">
                <div className="package-details-page__area-circle">
                  <img src={iconSrc} alt="" aria-hidden="true" />
                </div>
                <span className="package-details-page__area-label">{label}</span>
              </div>
            ))}
          </div>
        </section>
        ) : null}

        {complimentaryConsultation ? (
        <section
          className="package-details-page__complimentary-section"
          aria-label={complimentaryConsultation.sectionAriaLabel}
        >
          <h3 className="package-details-page__complimentary-title">{complimentaryConsultation.sectionTitle}</h3>

          <div className="package-details-page__complimentary-worth-pill">
            <ComplimentarySparkleIcon />
            <span>{complimentaryConsultation.worthLabel}</span>
          </div>

          <p className="package-details-page__complimentary-subtitle">What&apos;s Included</p>

          <div className="package-details-page__complimentary-list">
            {complimentaryConsultation.items.map((item) => (
              <div key={`${item.icon}-${item.label}`} className="package-details-page__complimentary-item">
                <ComplimentaryItemIcon iconKey={item.icon} />
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </section>
        ) : null}

        {isCustomReview ? (
          <section className="package-details-page__ai-section" aria-label="AI suggested tests">
            <div className="package-details-page__ai-head">
              <span className="package-details-page__ai-icon-box" aria-hidden="true">
                <AiSuggestedIcon />
              </span>
              <h3 className="package-details-page__ai-title">AI Suggested Tests</h3>
            </div>

            <div className="package-details-page__ai-box">
              {AI_SUGGESTED_TESTS.map((item) => (
                <article key={item.id} className="package-details-page__ai-item">
                  <div className="package-details-page__ai-item-copy">
                    <div className="package-details-page__ai-item-head">
                      <span className="package-details-page__ai-dot" aria-hidden="true" />
                      <span className="package-details-page__ai-label">{item.label}</span>
                    </div>
                    <p className="package-details-page__ai-copy">{item.description}</p>
                  </div>

                  <button type="button" className="package-details-page__ai-add-btn">
                    <span className="package-details-page__ai-add-text">Add</span>
                  </button>
                </article>
              ))}
            </div>
          </section>
        ) : null}

        {!isCustomReview ? (
          <section className="package-details-page__biomarker-section" aria-label="Why biomarker tests matter" ref={biomarkerSectionRef}>
            <h3 className="package-details-page__biomarker-title">Why Biomarker-Tests Matter</h3>

            <div className="package-details-page__biomarker-box">
              {BIOMARKER_BENEFITS.map((item, index) => (
                <div key={item.title} className="package-details-page__benefit-item">
                  <div className="package-details-page__benefit-marker-col" aria-hidden="true">
                    <div
                      className={`package-details-page__benefit-index ${biomarkerStage >= (index * 2) + 1 ? 'is-active' : ''}`}
                    >
                      {index + 1}
                    </div>
                    {index < BIOMARKER_BENEFITS.length - 1 ? (
                      <div
                        className={`package-details-page__benefit-line ${biomarkerStage >= (index * 2) + 2 ? 'is-active' : ''}`}
                      />
                    ) : null}
                  </div>

                  <div className="package-details-page__benefit-copy">
                    <h4>{item.title}</h4>
                    <p>{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        <section className="package-details-page__faq-section" aria-label="Frequently asked questions" ref={faqSectionRef}>
          <h3 className="package-details-page__faq-title">Frequently Asked Questions</h3>

          <div className="package-details-page__faq-list">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openFaqId === item.id;

              return (
                <div key={item.id} className="package-details-page__faq-item">
                  <button
                    type="button"
                    className="package-details-page__faq-row"
                    onClick={() => setOpenFaqId((prev) => (prev === item.id ? '' : item.id))}
                  >
                    <span className="package-details-page__faq-question">{item.question}</span>
                    <span className="package-details-page__faq-toggle" aria-hidden="true">
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>

                  {isOpen ? <p className="package-details-page__faq-answer">{item.answer}</p> : null}

                  <div className="package-details-page__faq-divider" />
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {activeOverlay !== 'patients' && !hideBookBar ? (
        <div className="package-details-page__book-bar" aria-label="Package booking bar">
          <div className="package-details-page__book-bar-inner">
            <div className="package-details-page__price-col">
              <span className="package-details-page__price-label">Package price:</span>
              <div className="package-details-page__price-line">
                <span className="package-details-page__price-current">{currentPriceText}</span>
                <span className="package-details-page__price-old">{oldPriceText}</span>
                <span className="package-details-page__price-off">{discountText}</span>
              </div>
            </div>

            <button type="button" className="package-details-page__book-cta" onClick={() => setActiveOverlay('patients')}>BOOK</button>
          </div>
        </div>
      ) : null}

      {activeOverlay && activeOverlay !== 'patients' ? (
        <div className="package-details-page__overlay" role="dialog" aria-modal="true" onClick={handleCloseOverlay}>
          <button type="button" className="package-details-page__overlay-close" aria-label="Close" onClick={handleCloseOverlay}>
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <rect width="32" height="32" rx="16" fill="#063533"/>
              <path d="M23.1992 8.75C23.2127 8.75003 23.2258 8.75513 23.2354 8.76465C23.2449 8.77417 23.25 8.78732 23.25 8.80078C23.25 8.81422 23.2448 8.82738 23.2354 8.83691L16.6006 15.4697L16.0703 16L16.6006 16.5303L23.2354 23.1631C23.2448 23.1726 23.25 23.1858 23.25 23.1992C23.25 23.2127 23.2449 23.2258 23.2354 23.2354C23.2258 23.2449 23.2127 23.25 23.1992 23.25C23.1858 23.25 23.1726 23.2448 23.1631 23.2354L16.5303 16.6006L16 16.0703L15.4697 16.6006L8.83691 23.2354C8.82738 23.2448 8.81422 23.25 8.80078 23.25C8.78732 23.25 8.77417 23.2449 8.76465 23.2354C8.75513 23.2258 8.75003 23.2127 8.75 23.1992C8.75 23.1858 8.75518 23.1726 8.76465 23.1631L15.3994 16.5303L15.9297 16L15.3994 15.4697L8.76465 8.83691C8.75998 8.83221 8.75644 8.82643 8.75391 8.82031C8.75136 8.81415 8.75 8.80745 8.75 8.80078C8.75002 8.79414 8.75136 8.78739 8.75391 8.78125C8.75646 8.77514 8.75996 8.76933 8.76465 8.76465C8.76933 8.75996 8.77514 8.75646 8.78125 8.75391C8.78739 8.75136 8.79414 8.75002 8.80078 8.75C8.80745 8.75 8.81415 8.75136 8.82031 8.75391C8.82643 8.75644 8.83221 8.75998 8.83691 8.76465L15.4697 15.3994L16 15.9297L16.5303 15.3994L23.1631 8.76465C23.1726 8.75518 23.1858 8.75 23.1992 8.75Z" fill="white" stroke="white" strokeWidth="1.5"/>
            </svg>
          </button>

          <div
            className={`package-details-page__overlay-sheet${activeOverlay === 'tests' ? ' is-tests' : ''}`}
            onClick={(event) => event.stopPropagation()}
          >
            <h3 className="package-details-page__overlay-title">
              {activeOverlay === 'why'
                ? 'Why this package?'
                : activeOverlay === 'about'
                  ? 'About the package'
                  : activeOverlay === 'samples'
                    ? 'Samples required'
                    : activeOverlay === 'prep'
                      ? 'Preparations'
                      : testsOverlayTitle}
            </h3>

            {activeOverlay === 'why' ? (
              <div className="package-details-page__overlay-points">
                {whyPackagePoints.map((point, index) => (
                  <div key={`${point}-${index}`} className="package-details-page__overlay-point">
                    <div className="package-details-page__overlay-index">{index + 1}</div>
                    <p>{point}</p>
                  </div>
                ))}
              </div>
            ) : null}

            {activeOverlay === 'about' ? (
              <div className="package-details-page__overlay-about-copy">
                {aboutParagraphs.map((paragraph, index) => (
                  <p key={`${paragraph}-${index}`}>{paragraph}</p>
                ))}
              </div>
            ) : null}

            {activeOverlay === 'samples' ? (
              <div className="package-details-page__samples-list">
                {sampleItemsToShow.map((item) => (
                  <div key={item.id} className="package-details-page__sample-item">
                    <div className="package-details-page__sample-icon-box">{item.icon}</div>
                    <h4>{item.label}</h4>
                    <p>{item.description}</p>
                  </div>
                ))}
              </div>
            ) : null}

            {activeOverlay === 'prep' ? (
              <div className="package-details-page__prep-list">
                {preparationGroupsToShow.map((group) => (
                  <section
                    key={group.id}
                    className={`package-details-page__prep-card package-details-page__prep-card--${group.tone}`}
                    aria-label={`${group.title} preparation`}
                  >
                    <div className="package-details-page__prep-head">
                      {group.icon}
                      <h4>{group.title}</h4>
                    </div>

                    <div className={`package-details-page__prep-steps package-details-page__prep-steps--${group.tone}`}>
                      {group.points.map((point) => (
                        <div key={point} className="package-details-page__prep-step">
                          <p>{point}</p>
                        </div>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            ) : null}

            {activeOverlay === 'tests' ? (
              <div className="package-details-page__tests-scroll">
                {parameterGroups.map((group) => (
                  <section key={group.id} className="package-details-page__test-card" aria-label={group.title}>
                    <div className="package-details-page__test-head">
                      <div className="package-details-page__test-icon-box">
                        {group.iconSrc ? (
                          <img
                            src={group.iconSrc}
                            alt=""
                            aria-hidden="true"
                            className="package-details-page__test-icon-img"
                          />
                        ) : (
                          <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 13 13" fill="none" aria-hidden="true">
                            <path d="M12.1667 6.33333H10.72C10.1961 6.33221 9.73563 6.68052 9.59417 7.185L8.22333 12.0617C8.20519 12.1239 8.14815 12.1667 8.08333 12.1667C8.01852 12.1667 7.96148 12.1239 7.94333 12.0617L4.72333 0.605C4.70519 0.542778 4.64815 0.5 4.58333 0.5C4.51852 0.5 4.46148 0.542778 4.44333 0.605L3.0725 5.48167C2.93162 5.98407 2.47428 6.33184 1.9525 6.33333H0.5" stroke="#90DF9E" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        )}
                      </div>
                      <h4>{group.title}</h4>
                    </div>

                    <div className="package-details-page__test-divider" />

                    <div className="package-details-page__test-grid">
                      {reorderItemsForPillPacking(group.items).map((item, idx) => (
                        <div key={`${group.id}-${item}-${idx}`} className="package-details-page__test-pill">
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>

                  </section>
                ))}

                <div className="package-details-page__overlay-grip package-details-page__overlay-grip--tests" aria-hidden="true" />
              </div>
            ) : null}

            {activeOverlay !== 'tests' ? <div className="package-details-page__overlay-grip" aria-hidden="true" /> : null}
          </div>
        </div>
      ) : null}

      {activeOverlay === 'patients' ? (
        <Suspense fallback={null}>
          <PatientSelectionOverlay
            open={activeOverlay === 'patients'}
            onClose={() => setActiveOverlay('')}
            customFlow={isCustomReview}
            initialPackage={overlayInitialPackage}
            onBookingConfirmed={isCustomReview ? onCustomBookingConfirmed : undefined}
          />
        </Suspense>
      ) : null}
    </div>
  );
};

export default PackageDetailsPage;