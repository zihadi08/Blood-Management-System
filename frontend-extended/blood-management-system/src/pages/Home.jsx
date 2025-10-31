import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Droplets, Users, Activity, Heart } from 'lucide-react'

const Home = () => {
  const { user, isAuthenticated } = useAuth()

  const features = [
    {
      icon: <Droplets className="h-8 w-8" />,
      title: 'Blood Inventory',
      description: 'Track available blood units across different blood groups and banks'
    },
    {
      icon: <Users className="h-8 w-8" />,
      title: 'Donor Management',
      description: 'Manage donor profiles and track donation history'
    },
    {
      icon: <Activity className="h-8 w-8" />,
      title: 'Real-time Updates',
      description: 'Get instant updates on blood requests and donations'
    },
    {
      icon: <Heart className="h-8 w-8" />,
      title: 'Save Lives',
      description: 'Connect donors with those in need quickly and efficiently'
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-white">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="relative z-10 pb-8 bg-transparent sm:pb-16 md:pb-20 lg:max-w-2xl lg:w-full lg:pb-28 xl:pb-32">
            <main className="mt-10 mx-auto max-w-7xl px-4 sm:mt-12 sm:px-6 md:mt-16 lg:mt-20 lg:px-8 xl:mt-28">
              <div className="sm:text-center lg:text-left">
                <h1 className="text-4xl tracking-tight font-extrabold text-gray-900 sm:text-5xl md:text-6xl">
                  <span className="block">Save Lives with</span>
                  <span className="block text-red-600">BloodFlow</span>
                </h1>
                <p className="mt-3 text-base text-gray-500 sm:mt-5 sm:text-lg sm:max-w-xl sm:mx-auto md:mt-5 md:text-xl lg:mx-0">
                  A comprehensive blood management system connecting donors, hospitals, 
                  and blood banks to ensure timely availability of blood for those in need.
                </p>
                <div className="mt-5 sm:mt-8 sm:flex sm:justify-center lg:justify-start">
                  <div className="rounded-md shadow">
                    {isAuthenticated ? (
                      <Link
                        to={user?.user_type === 'admin' ? '/admin' : '/donor'}
                        className="btn-primary w-full flex items-center justify-center px-8 py-3 text-base font-medium md:py-4 md:text-lg md:px-10"
                      >
                        Go to Dashboard
                      </Link>
                    ) : (
                      <Link
                        to="/register"
                        className="btn-primary w-full flex items-center justify-center px-8 py-3 text-base font-medium md:py-4 md:text-lg md:px-10"
                      >
                        Get Started
                      </Link>
                    )}
                  </div>
                  <div className="mt-3 sm:mt-0 sm:ml-3">
                    <Link
                      to="/login"
                      className="btn-secondary w-full flex items-center justify-center px-8 py-3 text-base font-medium md:py-4 md:text-lg md:px-10"
                    >
                      Sign In
                    </Link>
                  </div>
                </div>
              </div>
            </main>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:text-center">
            <h2 className="text-base text-red-600 font-semibold tracking-wide uppercase">Features</h2>
            <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-gray-900 sm:text-4xl">
              Everything you need to manage blood donations
            </p>
          </div>

          <div className="mt-10">
            <div className="space-y-10 md:space-y-0 md:grid md:grid-cols-2 md:gap-x-8 md:gap-y-10">
              {features.map((feature, index) => (
                <div key={index} className="relative">
                  <div className="absolute flex items-center justify-center h-12 w-12 rounded-md bg-red-500 text-white">
                    {feature.icon}
                  </div>
                  <div className="ml-16">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">{feature.title}</h3>
                    <p className="mt-2 text-base text-gray-500">{feature.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      {isAuthenticated && (
        <div className="py-12 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
                Quick Actions
              </h2>
            </div>
            <div className="mt-8 flex justify-center space-x-4">
              {user?.user_type === 'donor' && (
                <>
                  <Link to="/create-donation" className="btn-success">
                    Donate Blood
                  </Link>
                  <Link to="/request-blood" className="btn-primary">
                    Request Blood
                  </Link>
                </>
              )}
              {user?.user_type === 'admin' && (
                <Link to="/admin" className="btn-primary">
                  Manage System
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Home