// const App = () => {
//   // Context setup
//   const EarningsContext = React.createContext(undefined)
//   const GeneralContext = React.createContext(undefined)

//   const useEarnings = () => {
//     const context = React.useContext(EarningsContext)
//     if (!context) {
//       throw new Error('useEarnings must be used within Providers!')
//     }
//     return context
//   }

//   const useGeneral = () => {
//     const context = React.useContext(GeneralContext)
//     if (!context) {
//       throw new Error('useGeneral must be used within Providers!')
//     }
//     return context
//   }

//   // Providers component
//   const Providers = ({children}) => {
//     const [firstLoad, setFirstLoad] = React.useState(false)
//     const [modalIsOpen, setModalIsOpen] = React.useState(false)
//     const modalToggle = () => setModalIsOpen((prev) => !prev)
//     const modalClose = () => setModalIsOpen(false)
//     const [navIsOpen, setNavIsOpen] = React.useState(false)
//     const navToggle = () => setNavIsOpen((prev) => !prev)
//     const navClose = () => setNavIsOpen(false)

//     // earnings data
//     const amount = 30
//     const nextPayout = 10550
//     const pointsA = [
//       0, 0.05, 0.05, 0.23, 0.22, 0.35, 0.25, 0.58, 0.54, 0.93, 0.9,
//     ]
//     const pointsB = [0, 0, 0.25, 0.17, 0.21, 0.18, 0.53, 0.83, 0.39, 0.42]

//     const general = {
//       firstLoad,
//       setFirstLoad,
//       modalIsOpen,
//       modalToggle,
//       modalClose,
//       navIsOpen,
//       navToggle,
//       navClose,
//     }
//     const earnings = {amount, nextPayout, pointsA, pointsB}

//     return (
//       <GeneralContext.Provider value={general}>
//         <EarningsContext.Provider value={earnings}>
//           {children}
//         </EarningsContext.Provider>
//       </GeneralContext.Provider>
//     )
//   }

//   // Icon component
//   const Icon = ({icon, className = 'w-4 h-4'}) => {
//     const icons = {
//       apple: (
//         <path
//           fill='currentColor'
//           d='M 10.457 2.551 C 11.04 1.875 11.434 0.934 11.326 -0.003 C 10.485 0.029 9.468 0.534 8.866 1.209 C 8.324 1.808 7.852 2.766 7.979 3.684 C 8.917 3.754 9.874 3.228 10.457 2.551 M 12.56 8.496 C 12.583 10.918 14.776 11.724 14.8 11.734 C 14.783 11.791 14.45 12.882 13.645 14.01 C 12.948 14.985 12.226 15.955 11.088 15.976 C 9.97 15.996 9.61 15.341 8.331 15.341 C 7.053 15.341 6.653 15.955 5.595 15.996 C 4.497 16.035 3.659 14.941 2.958 13.97 C 1.522 11.984 0.426 8.356 1.899 5.908 C 2.63 4.694 3.937 3.923 5.355 3.904 C 6.434 3.884 7.452 4.599 8.112 4.599 C 8.771 4.599 10.009 3.739 11.31 3.866 C 11.854 3.887 13.384 4.076 14.364 5.452 C 14.285 5.499 12.54 6.472 12.56 8.496'
//         />
//       ),
//       google: (
//         <path
//           fill='currentColor'
//           d='M 8.311 7.279 L 8.311 9.464 L 13.535 9.464 C 13.449 10.533 13.012 11.486 12.341 12.222 L 12.344 12.218 C 11.372 13.208 10.021 13.822 8.526 13.822 C 8.45 13.822 8.375 13.82 8.3 13.817 L 8.311 13.817 C 5.145 13.816 2.58 11.25 2.58 8.084 C 2.58 8.056 2.58 8.029 2.58 8.003 L 2.58 8.007 C 2.58 7.984 2.58 7.957 2.58 7.93 C 2.58 4.764 5.145 2.198 8.311 2.196 C 8.332 2.196 8.357 2.196 8.383 2.196 C 9.885 2.196 11.248 2.792 12.249 3.761 L 12.247 3.76 L 13.785 2.222 C 12.417 0.85 10.526 0 8.436 0 C 8.392 0 8.349 0.001 8.305 0.001 L 8.311 0.001 C 8.31 0.001 8.309 0.001 8.307 0.001 C 3.869 0.001 0.263 3.567 0.2 7.991 L 0.2 7.997 C 0.263 12.427 3.869 15.994 8.307 15.994 C 8.309 15.994 8.31 15.994 8.312 15.994 C 8.402 15.997 8.507 16 8.613 16 C 10.685 16 12.556 15.14 13.889 13.757 L 13.891 13.755 C 15.067 12.473 15.787 10.758 15.787 8.874 C 15.787 8.794 15.786 8.714 15.783 8.635 L 15.784 8.646 C 15.784 8.618 15.784 8.583 15.784 8.549 C 15.784 8.1 15.742 7.66 15.661 7.234 L 15.668 7.278 L 8.311 7.279 Z'
//         />
//       ),
//       lock: (
//         <path
//           fillRule='evenodd'
//           clipRule='evenodd'
//           d='M5.25 10.0546V8C5.25 4.27208 8.27208 1.25 12 1.25C15.7279 1.25 18.75 4.27208 18.75 8V10.0546C19.8648 10.1379 20.5907 10.348 21.1213 10.8787C22 11.7574 22 13.1716 22 16C22 18.8284 22 20.2426 21.1213 21.1213C20.2426 22 18.8284 22 16 22H8C5.17157 22 3.75736 22 2.87868 21.1213C2 20.2426 2 18.8284 2 16C2 13.1716 2 11.7574 2.87868 10.8787C3.40931 10.348 4.13525 10.1379 5.25 10.0546ZM6.75 8C6.75 5.10051 9.10051 2.75 12 2.75C14.8995 2.75 17.25 5.10051 17.25 8V10.0036C16.867 10 16.4515 10 16 10H8C7.54849 10 7.13301 10 6.75 10.0036V8ZM14 16C14 17.1046 13.1046 18 12 18C10.8954 18 10 17.1046 10 16C10 14.8954 10.8954 14 12 14C13.1046 14 14 14.8954 14 16Z'
//           fill='currentColor'
//         />
//       ),
//       logo: (
//         <g fill='currentColor'>
//           <path d='M 8.933 0.206 C 8.933 0.206 8.404 0.14 7.973 0.631 C 7.534 1.131 7.449 2.12 7.377 2.586 L 6.493 8.186 C 6.446 8.652 6.758 9.013 7.087 9.286 C 7.364 9.516 7.68 9.585 8.147 9.585 L 11.413 9.585 C 11.879 9.585 12.115 9.537 12.448 9.338 C 12.744 9.162 13.023 8.675 13.023 8.675 C 13.237 8.282 15.08 3.234 15.08 3.234 C 15.251 2.798 15.598 1.771 15.381 1.138 C 15.237 0.717 14.863 0.275 14.396 0.244 C 9.2 0.2 8.933 0.206 8.933 0.206 Z' />
//           <path d='M 1.684 5.619 C 1.684 5.619 0.743 5.593 0.607 6.839 L 0.453 10.567 C 0.437 11.033 0.541 11.28 0.949 11.621 C 1.244 11.868 2.006 11.887 2.006 11.887 C 2.006 11.887 3.308 11.917 3.705 11.875 C 4.237 11.819 4.749 11.195 4.827 10.729 L 5.33 7.486 C 5.408 7.019 5.53 6.371 5.144 6.029 C 4.624 5.568 4.244 5.619 3.777 5.619 L 1.684 5.619 Z' />
//           <path d='M 5.803 12.534 L 5.479 14.571 C 5.387 15.295 5.877 15.69 6.343 15.768 L 7.796 15.78 C 8.317 15.766 8.608 15.606 8.825 15.081 L 9.803 12.392 C 10.029 11.565 9.819 11.182 9.023 11.152 C 9.023 11.152 7.874 11.102 7.029 11.126 C 5.952 11.156 5.803 12.534 5.803 12.534 Z' />
//         </g>
//       ),
//       caretRight: (
//         <polyline
//           fill='none'
//           stroke='currentColor'
//           strokeLinecap='round'
//           strokeLinejoin='round'
//           strokeWidth='1.5'
//           points='6 4,10 8,6 12'
//         />
//       ),
//       close: (
//         <g stroke='currentColor' strokeWidth='1'>
//           <polyline points='1 1,15 15' />
//           <polyline points='1 15,15 1' />
//         </g>
//       ),
//       hamburger: (
//         <>
//           <g fill='none' stroke='currentColor' strokeWidth='4'>
//             <polyline points='0 2,32 2' />
//             <polyline points='0 10,32 10' />
//           </g>
//           <text
//             fill='currentColor'
//             fontSize={11}
//             textAnchor='middle'
//             x='16'
//             y='29'
//           >
//             Menu
//           </text>
//         </>
//       ),
//     }

//     return (
//       <svg className={className} viewBox='0 0 16 16' aria-hidden='true'>
//         {icons[icon]}
//       </svg>
//     )
//   }

//   // Logo component
//   const Logo = () => {
//     return (
//       <a
//         className='flex items-center gap-1 text-gray-900 dark:text-gray-100 text-xl no-underline'
//         href='/'
//       >
//         <Icon icon='logo' className='w-5 h-5' />
//         earnwave
//       </a>
//     )
//   }

//   // Header component
//   const Header = () => {
//     const {navToggle} = useGeneral()
//     return (
//       <header className='flex justify-between items-center max-w-4xl mx-auto py-6 border-b border-gray-200 dark:border-gray-700'>
//         <Logo />
//         <button
//           className='md:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800'
//           onClick={navToggle}
//           title='Menu'
//         >
//           <Icon icon='hamburger' className='w-8 h-8' />
//         </button>
//         <Nav />
//       </header>
//     )
//   }

//   // Nav component
//   const Nav = () => {
//     const {modalToggle, navIsOpen, navClose} = useGeneral()
//     const [navClass, setNavClass] = React.useState('')

//     const routes = [
//       {href: '/about', text: 'About'},
//       {href: '/for-business', text: 'For business'},
//       {href: '/media', text: 'Media'},
//       {href: '/blog', text: 'Blog'},
//     ]

//     function signUpOpenModal() {
//       modalToggle()
//       navClose()
//     }

//     React.useEffect(() => {
//       if (navIsOpen) {
//         setNavClass('translate-x-0')
//       } else {
//         setNavClass('-translate-x-full')
//       }
//     }, [navIsOpen])

//     return (
//       <>
//         <nav
//           className={`fixed md:static top-0 left-0 w-full h-full md:h-auto bg-gray-50 dark:bg-gray-900 md:bg-transparent z-50 transform ${navClass} md:transform-none transition-transform duration-300 md:block`}
//         >
//           <div className='md:hidden p-4'>
//             <button
//               className='p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800'
//               onClick={navClose}
//               title='Close'
//             >
//               <Icon icon='close' className='w-6 h-6' />
//             </button>
//           </div>
//           <ul className='flex flex-col md:flex-row md:items-center md:gap-6'>
//             {routes.map((route, i) => (
//               <li key={i}>
//                 <a
//                   href={route.href}
//                   className='block px-6 py-4 md:p-0 hover:bg-gray-100 dark:hover:bg-gray-800 md:hover:bg-transparent md:hover:underline'
//                   onClick={navClose}
//                 >
//                   {route.text}
//                 </a>
//               </li>
//             ))}
//             <li className='px-6 py-4 md:p-0'>
//               <button
//                 className='bg-white dark:bg-gray-700 text-gray-900 dark:text-white px-7 py-2 rounded-full shadow hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors'
//                 onClick={signUpOpenModal}
//               >
//                 Sign up
//               </button>
//             </li>
//           </ul>
//         </nav>
//         {navIsOpen && (
//           <div
//             className='fixed inset-0 bg-black/50 z-40 md:hidden'
//             onClick={navClose}
//           ></div>
//         )}
//       </>
//     )
//   }

//   // Widget component
//   const Widget = ({centered, children}) => {
//     const [entering, setEntering] = React.useState(true)

//     React.useEffect(() => {
//       const timeout = setTimeout(() => {
//         setEntering(false)
//       }, 3000)
//       return () => clearTimeout(timeout)
//     }, [])

//     return (
//       <div
//         className={`bg-gray-50 dark:bg-gray-800 rounded-3xl shadow-lg p-9 min-h-80 flex flex-col relative overflow-hidden ${entering ? 'animate-fade-in' : ''} ${centered ? 'items-center' : ''}`}
//       >
//         {children}
//       </div>
//     )
//   }

//   // Earnings widget
//   const Earnings = () => {
//     const {amount, nextPayout, pointsA, pointsB} = useEarnings()
//     const amountFormatted = new Intl.NumberFormat('en-US', {
//       style: 'currency',
//       currency: 'USD',
//     }).format(amount)
//     const nextPayoutFormatted = new Intl.NumberFormat('en-US').format(
//       nextPayout
//     )

//     return (
//       <Widget>
//         <div className='bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 rounded-2xl px-4 py-1.5 text-sm w-fit mb-1.5'>
//           Your earnings
//         </div>
//         <div className='text-6xl font-light mb-3'>{amountFormatted}</div>
//         <div className='text-gray-700 dark:text-gray-300'>Next payout in:</div>
//         <div className='text-xl font-semibold'>{nextPayoutFormatted} pts</div>
//         <WidgetGraph pointsA={pointsA} pointsB={pointsB} />
//       </Widget>
//     )
//   }

//   // WidgetGraph component
//   const WidgetGraph = ({pointsA, pointsB}) => {
//     const graphWidth = 160
//     const graphHeight = 120
//     const margin = 2

//     function pointsToString(points) {
//       return points
//         .map((point, i) => {
//           const x = (i / (points.length - 1)) * (graphWidth - margin * 2)
//           const y =
//             graphHeight - margin * 2 - point * (graphHeight - margin * 2)
//           return `${x} ${y}`
//         })
//         .join(',')
//     }

//     return (
//       <svg
//         className='absolute bottom-3 right-3 w-3/4 max-w-72'
//         viewBox={`0 0 ${graphWidth} ${graphHeight}`}
//       >
//         <g
//           fill='none'
//           stroke='currentColor'
//           strokeLinecap='round'
//           strokeLinejoin='round'
//           strokeWidth={2}
//           transform={`translate(${margin},${margin})`}
//         >
//           <polyline points={pointsToString(pointsB)} opacity={0.1} />
//           <polyline points={pointsToString(pointsA)} />
//         </g>
//       </svg>
//     )
//   }

//   // Sources widget
//   const Sources = () => {
//     const [connecting, setConnecting] = React.useState(true)

//     return (
//       <Widget centered={true}>
//         <div className='absolute inset-0 rounded-3xl overflow-hidden'>
//           <div className='absolute inset-0 bg-gradient-to-b from-white/30 to-transparent dark:from-white/5'></div>
//         </div>
//         <h2 className='text-2xl font-light mb-3 relative z-10'>
//           Connect sources
//         </h2>
//         <label className='relative inline-block w-16 h-10 mb-12'>
//           <input
//             type='checkbox'
//             className='opacity-0 w-0 h-0'
//             checked={connecting}
//             onChange={(e) => setConnecting(e.target.checked)}
//           />
//           <span
//             className={`absolute cursor-pointer inset-0 bg-gray-200 dark:bg-gray-700 rounded-full transition-colors before:absolute before:content-[''] before:h-8 before:w-8 before:left-1 before:bottom-1 before:bg-white before:rounded-full before:transition-transform ${connecting ? 'bg-gray-600 dark:bg-gray-400 before:translate-x-6' : ''}`}
//           ></span>
//         </label>
//         <SourceIcons />
//         <AppStoreButton />
//       </Widget>
//     )
//   }

//   // SourceIcons component
//   const SourceIcons = () => {
//     return (
//       <div className='flex justify-between w-full max-w-96 mb-8'>
//         <div className='w-14 h-14 bg-white rounded-full shadow-md flex items-center justify-center'>
//           <span className='text-2xl'>🎵</span>
//         </div>
//         <div className='w-12 h-12 bg-white rounded-full shadow-md flex items-center justify-center -mt-4'>
//           <span className='text-xl'>🚗</span>
//         </div>
//         <div className='w-12 h-12 bg-white rounded-full shadow-md flex items-center justify-center -mt-4'>
//           <span className='text-xl'>📦</span>
//         </div>
//         <div className='w-14 h-14 bg-white rounded-full shadow-md flex items-center justify-center'>
//           <span className='text-2xl'>🎬</span>
//         </div>
//       </div>
//     )
//   }

//   // AppStoreButton component
//   const AppStoreButton = () => {
//     return (
//       <a
//         href='#'
//         className='flex items-center gap-2 bg-gray-700 dark:bg-white text-white dark:text-gray-700 px-6 py-3 rounded-full hover:bg-gray-600 dark:hover:bg-gray-100 transition-colors'
//       >
//         <Icon icon='apple' className='w-5 h-5' />
//         <div className='flex flex-col items-start'>
//           <small className='text-xs'>Download on the</small>
//           <span className='text-base leading-none'>App Store</span>
//         </div>
//       </a>
//     )
//   }

//   // LearnMore widget
//   const LearnMore = () => {
//     return (
//       <Widget>
//         <div className='relative w-full max-w-80 mx-auto mb-8'>
//           <QuestionTags />
//         </div>
//         <div className='flex items-center justify-between gap-6'>
//           <p className='text-gray-700 dark:text-gray-300 m-0'>
//             Learn more from your data and make better decisions
//           </p>
//           <button className='bg-gray-100 dark:bg-gray-700 p-2.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors'>
//             <Icon icon='caretRight' className='w-5 h-5' />
//           </button>
//         </div>
//       </Widget>
//     )
//   }

//   // QuestionTags component
//   const QuestionTags = () => {
//     const questions = [
//       'How much money have I saved on discounts?',
//       'Where do I mostly shop during the winter?',
//       'Any products I should be interested in?',
//     ]

//     return (
//       <div className='space-y-4'>
//         {questions.map((question, i) => (
//           <div
//             key={i}
//             className={`bg-gray-${100 + i * 50} dark:bg-gray-${700 - i * 50} rounded-2xl p-4 transform rotate-${i === 0 ? '-3' : i === 1 ? '2' : '-1'}`}
//           >
//             <div className='w-2 h-2 bg-gray-400 rounded-full mb-2'></div>
//             <p className='text-sm text-gray-800 dark:text-gray-200 m-0'>
//               {question}
//             </p>
//           </div>
//         ))}
//       </div>
//     )
//   }

//   // Locks component
//   const Locks = () => {
//     return (
//       <div className='flex items-center justify-center gap-3 mt-10 w-full'>
//         <div className='w-2 h-2 rounded-full border-2 border-gray-200 dark:border-gray-600'></div>
//         <div className='w-6 h-px bg-gray-200 dark:bg-gray-700'></div>
//         <div className='w-3 h-3 rounded-full border-4 border-gray-200 dark:border-gray-600'></div>
//         <div className='w-6 h-px bg-gray-200 dark:bg-gray-700'></div>
//         <div className='w-10 h-10 rounded-full bg-gray-50 dark:bg-gray-800 shadow-lg flex items-center justify-center'>
//           <Icon
//             icon='lock'
//             className='w-5 h-5 text-gray-200 dark:text-gray-600'
//           />
//         </div>
//         <div className='w-6 h-px bg-gray-200 dark:bg-gray-700'></div>
//         <div className='w-3 h-3 rounded-full border-4 border-gray-200 dark:border-gray-600'></div>
//         <div className='w-6 h-px bg-gray-200 dark:bg-gray-700'></div>
//         <div className='w-2 h-2 rounded-full border-2 border-gray-200 dark:border-gray-600'></div>
//       </div>
//     )
//   }

//   // Login modal component
//   const Login = () => {
//     const {modalIsOpen, modalClose} = useGeneral()
//     const [email, setEmail] = React.useState('')
//     const [pass, setPass] = React.useState('')

//     function submit(e) {
//       e.preventDefault()
//       console.log('Logged in!')
//     }

//     if (!modalIsOpen) return null

//     return (
//       <>
//         <div className='fixed inset-6 m-auto bg-gray-50 dark:bg-gray-900 rounded-3xl max-w-2xl h-fit z-50 p-12 overflow-y-auto'>
//           <form className='max-w-sm mx-auto mb-18' onSubmit={submit}>
//             <h2 className='flex flex-col items-center text-2xl font-normal mb-9'>
//               <Icon icon='logo' className='w-8 h-8 mb-4' />
//               Create your account
//             </h2>
//             <button
//               type='button'
//               className='w-full bg-gray-700 dark:bg-white text-white dark:text-gray-700 py-5 px-6 rounded-full flex items-center justify-center gap-2 hover:bg-gray-600 dark:hover:bg-gray-100 transition-colors'
//             >
//               <Icon icon='google' className='w-5 h-5' />
//               Continue with Google
//             </button>
//             <hr className='my-9 border-gray-200 dark:border-gray-700' />
//             <div className='mb-3'>
//               <label htmlFor='email' className='block mb-1'>
//                 Your email
//               </label>
//               <input
//                 id='email'
//                 type='email'
//                 value={email}
//                 onChange={(e) => setEmail(e.target.value)}
//                 className='w-full bg-white dark:bg-gray-800 rounded-full px-6 py-5 outline-none'
//               />
//             </div>
//             <div className='mb-9'>
//               <label htmlFor='pass' className='block mb-1'>
//                 Create a password
//               </label>
//               <input
//                 id='pass'
//                 type='password'
//                 value={pass}
//                 onChange={(e) => setPass(e.target.value)}
//                 className='w-full bg-white dark:bg-gray-800 rounded-full px-6 py-5 outline-none'
//               />
//             </div>
//             <button
//               type='submit'
//               className='w-full bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-white py-5 px-6 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors'
//             >
//               Continue with email
//             </button>
//             <p className='text-center mt-6 text-sm'>
//               <a href='#' className='text-blue-600 hover:underline'>
//                 Already have an account?
//               </a>
//             </p>
//           </form>
//           <p className='text-center text-sm text-gray-600 dark:text-gray-400'>
//             By signing up, you agree to the{' '}
//             <a href='#' className='text-blue-600 hover:underline'>
//               Terms of Service
//             </a>{' '}
//             and{' '}
//             <a href='#' className='text-blue-600 hover:underline'>
//               Privacy Policy
//             </a>
//           </p>
//         </div>
//         <div
//           className='fixed inset-0 bg-black/50 z-40'
//           onClick={modalClose}
//         ></div>
//       </>
//     )
//   }

//   // Home page component
//   const Home = () => {
//     const {firstLoad, setFirstLoad} = useGeneral()

//     React.useEffect(() => {
//       if (!firstLoad) {
//         setFirstLoad(true)
//       }
//     }, [firstLoad, setFirstLoad])

//     return (
//       <main>
//         <article className='max-w-4xl mx-auto mb-12'>
//           <div className='text-center animate-fade-in'>
//             <h1 className='text-6xl font-normal mb-6 pt-22'>
//               Connect. Learn. Earn.
//             </h1>
//             <p className='text-gray-700 dark:text-gray-300 text-lg font-light max-w-3xl mx-auto'>
//               Your data is a profitable asset. With Earnwave you control what
//               data to share anonymously and earn from it.
//             </p>
//             <Locks />
//           </div>
//         </article>
//         <div className='grid md:grid-cols-3 gap-6 max-w-7xl mx-auto mb-24'>
//           <Earnings />
//           <Sources />
//           <LearnMore />
//         </div>
//       </main>
//     )
//   }

//   // Main App rendering
//   return (
//     <Providers>
//       <div className='min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 overflow-hidden'>
//         <div className='h-screen overflow-y-auto px-6 relative'>
//           <div className='absolute top-30 left-0 w-46 h-240 bg-gradient-to-b from-gray-150 dark:from-gray-800 to-transparent rounded-tr-full animate-slide-up -z-10'></div>
//           <div className='absolute top-30 right-0 w-46 h-240 bg-gradient-to-b from-gray-150 dark:from-gray-800 to-transparent rounded-tl-full animate-slide-up -z-10'></div>
//           <Header />
//           <Home />
//         </div>
//         <Login />
//       </div>
//       <style jsx>{`
//         @keyframes fade-in {
//           from {
//             opacity: 0;
//           }
//           to {
//             opacity: 1;
//           }
//         }
//         @keyframes slide-up {
//           from {
//             opacity: 0;
//             transform: translateY(3rem);
//           }
//           to {
//             opacity: 1;
//             transform: translateY(0);
//           }
//         }
//         .animate-fade-in {
//           animation: fade-in 0.5s ease-out;
//         }
//         .animate-slide-up {
//           animation: slide-up 1.5s ease-out;
//         }
//       `}</style>
//     </Providers>
//   )
// }

// const root = ReactDOM.createRoot(document.getElementById('root'))
// root.render(<App />)
