import React from 'react'
import { Link } from 'react-router-dom'
import { 
  Phone, Shield, Heart, BookOpen, ExternalLink, 
  MessageCircle, Mail, MapPin, Clock, AlertTriangle,
  ArrowLeft, FileText, Users
} from 'lucide-react'

const Support = () => {
  const emergencyContacts = [
    {
      icon: Phone,
      title: 'Women Helpline',
      number: '1091',
      description: '24/7 National Women Helpline',
      color: 'from-green-600 to-emerald-600',
      available: true,
    },
    {
      icon: Shield,
      title: 'Cybercrime Reporting',
      number: '1930',
      description: 'Cybercrime Helpline',
      color: 'from-cyan-600 to-blue-600',
      available: true,
    },
    {
      icon: AlertTriangle,
      title: 'Emergency',
      number: '112',
      description: 'Police Emergency Services',
      color: 'from-red-600 to-orange-600',
      available: true,
    },
  ]

  const resources = [
    {
      title: 'National Commission for Women',
      description: 'Official body for women rights in India',
      link: 'https://ncw.nic.in',
    },
    {
      title: 'Cybercrime Portal',
      description: 'Report cyber crimes online',
      link: 'https://cybercrime.gov.in',
    },
    {
      title: 'IT Act 2000',
      description: 'India\'s IT law and regulations',
      link: 'https://www.meity.gov.in/content/information-technology-act-2000',
    },
    {
      title: 'Legal Aid India',
      description: 'Free legal services',
      link: 'https://legalaidindia.gov.in',
    },
  ]

  const mentalHealth = [
    {
      title: 'iCall - Tata Institute of Social Sciences',
      phone: '9152987821',
      timing: 'Mon-Sat, 8am-10pm',
      description: 'Free mental health helpline',
    },
    {
      title: 'Vandrevala Foundation Helpline',
      phone: '1860 266 2345',
      timing: '24/7',
      description: 'Mental health support',
    },
    {
      title: 'NIMHANS Helpline',
      phone: '080 4611 0007',
      timing: '24/7',
      description: 'National Institute of Mental Health',
    },
  ]

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <header className="bg-gray-800/50 backdrop-blur-lg border-b border-gray-700/50 p-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-2 text-gray-400 hover:text-white">
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Home</span>
          </Link>
          <h1 className="text-xl font-semibold">Support Resources</h1>
          <div className="w-20"></div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-8">
        {/* Emergency Banner */}
        <div className="bg-gradient-to-r from-red-900/50 to-orange-900/50 border border-red-500/30 rounded-2xl p-8 mb-8">
          <div className="flex items-start space-x-4">
            <div className="p-4 bg-red-500/20 rounded-xl">
              <AlertTriangle className="w-8 h-8 text-red-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold mb-2">Need Immediate Help?</h2>
              <p className="text-gray-300 mb-4">
                If you're in immediate danger, please contact emergency services right away.
              </p>
              <div className="flex flex-wrap gap-4">
                <a href="tel:1091" className="btn-primary flex items-center space-x-2">
                  <Phone className="w-5 h-5" />
                  <span>Call 1091</span>
                </a>
                <a href="tel:112" className="btn-secondary flex items-center space-x-2">
                  <Shield className="w-5 h-5" />
                  <span>Emergency 112</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Emergency Contacts */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-6 flex items-center space-x-3">
            <Phone className="w-7 h-7 text-purple-400" />
            <span>Emergency Contacts</span>
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            {emergencyContacts.map((contact, index) => (
              <div
                key={index}
                className="glass-card rounded-2xl p-6 hover:scale-[1.02] transition-transform"
              >
                <div className={`inline-flex p-3 rounded-xl bg-gradient-to-r ${contact.color} mb-4`}>
                  <contact.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold mb-1">{contact.title}</h3>
                <p className="text-3xl font-bold text-white mb-2">{contact.number}</p>
                <p className="text-gray-400 text-sm">{contact.description}</p>
                {contact.available && (
                  <span className="inline-flex items-center space-x-1 mt-3 text-green-400 text-sm">
                    <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                    <span>Available 24/7</span>
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Mental Health Support */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-6 flex items-center space-x-3">
            <Heart className="w-7 h-7 text-pink-400" />
            <span>Mental Health Support</span>
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            {mentalHealth.map((item, index) => (
              <div
                key={index}
                className="glass-card rounded-2xl p-6"
              >
                <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                <p className="text-gray-400 text-sm mb-3">{item.description}</p>
                <a
                  href={`tel:${item.phone}`}
                  className="block text-pink-400 font-medium mb-1"
                >
                  {item.phone}
                </a>
                <p className="text-sm text-gray-500 flex items-center space-x-1">
                  <Clock className="w-4 h-4" />
                  <span>{item.timing}</span>
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Legal Resources */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-6 flex items-center space-x-3">
            <BookOpen className="w-7 h-7 text-cyan-400" />
            <span>Legal Resources</span>
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            {resources.map((resource, index) => (
              <a
                key={index}
                href={resource.link}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-card rounded-xl p-5 flex items-center justify-between hover:bg-gray-800/50 transition-colors group"
              >
                <div>
                  <h3 className="font-semibold group-hover:text-purple-400 transition-colors">
                    {resource.title}
                  </h3>
                  <p className="text-sm text-gray-400">{resource.description}</p>
                </div>
                <ExternalLink className="w-5 h-5 text-gray-500 group-hover:text-white" />
              </a>
            ))}
          </div>
        </section>

        {/* College Support */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-6 flex items-center space-x-3">
            <Users className="w-7 h-7 text-emerald-400" />
            <span>College Support</span>
          </h2>
          <div className="glass-card rounded-2xl p-6">
            <p className="text-gray-300 mb-4">
              Your college has an Internal Complaints Committee (ICC) as mandated by the 
              Sexual Harassment of Women at Workplace (Prevention, Prohibition and Redressal) Act, 2013.
            </p>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold mb-2">Contact Your ICC</h4>
                <p className="text-gray-400 text-sm">
                  Reach out to your college's ICC for any harassment-related complaints. 
                  They are required to respond within 7 days.
                </p>
              </div>
              <div>
                <h4 className="font-semibold mb-2">College Counselor</h4>
                <p className="text-gray-400 text-sm">
                  Your college provides free counseling services. Contact your student 
                  affairs office for more information.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Privacy Note */}
        <div className="bg-gray-800/50 rounded-xl p-6">
          <div className="flex items-start space-x-4">
            <Shield className="w-6 h-6 text-green-400 flex-shrink-0 mt-1" />
            <div>
              <h4 className="font-semibold mb-2">Your Privacy is Protected</h4>
              <p className="text-gray-400 text-sm">
                All information shared through this platform is treated with strict confidentiality. 
                We do not share your personal information with anyone without your explicit consent. 
                You can choose to report anonymously, and your identity will never be revealed to 
                the accused party.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default Support
