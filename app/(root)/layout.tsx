import Sidebar from "./components/Sidebar"
import Navbar from "./components/Navbar"

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ backgroundColor: '#000000', minHeight: '100vh' }}>
      <Navbar />
      <div style={{
        display: 'flex',
        paddingTop: '56px',
      }}>
        <Sidebar />
        <main style={{
          flex: 1,
          minHeight: 'calc(100vh - 56px)',
          overflow: 'auto',
        }}>
          {children}
        </main>
      </div>
    </div>
  )
}